const Project = require("../models/Project");
const User = require("../models/User");
const mongoose = require("mongoose");

async function populateProjectTeams(projectDoc) {
  const id = projectDoc?._id ?? projectDoc;
  return Project.findById(id)
    .populate("members", "name email")
    .populate("createdBy", "name email");
}

function strId(value) {
  if (value != null && typeof value === "object" && value._id != null) {
    return String(value._id);
  }
  if (value == null) return "";
  return String(value);
}

/** Project creator or system admin may add/remove members. */
function canManageProjectMembers(project, req) {
  if (req.user.role === "admin") return true;
  if (!project.createdBy) return false;
  return strId(project.createdBy) === String(req.user.id);
}

async function findAccessibleProject(id, req) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return Project.findOne({
    _id: id,
    $or: [{ createdBy: req.user.id }, { members: req.user.id }],
  })
    .populate("members", "name email")
    .populate("createdBy", "name email");
}

// Create project (auth required — unchanged semantics)
const createProject = async (req, res) => {
  try {
    const { title, description, members } = req.body;

    const created = await Project.create({
      title,
      description,
      members: members || [],
      createdBy: req.user.id,
    });

    const populated = await populateProjectTeams(created);
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get projects the user can access
const getProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    const projects = await Project.find({
      $or: [{ createdBy: userId }, { members: userId }],
    })
      .populate("members", "name email")
      .populate("createdBy", "name email")
      .sort({ updatedAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project id" });
    }
    const project = await Project.findOne({
      _id: id,
      $or: [{ createdBy: req.user.id }, { members: req.user.id }],
    })
      .populate("members", "name email")
      .populate("createdBy", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** GET members + creator detail for viewers with project access */
const getProjectMembers = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await findAccessibleProject(id, req);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json({
      createdBy: project.createdBy,
      members: project.members || [],
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** PUT add member — creator or admin only */
const addProjectMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project id" });
    }
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const projectRaw = await Project.findById(id);
    if (!projectRaw) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!canManageProjectMembers(projectRaw, req)) {
      return res.status(403).json({ message: "Not allowed to add members" });
    }

    const targetUser = await User.findById(userId).select("_id");
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const creatorId = projectRaw.createdBy
      ? String(projectRaw.createdBy)
      : null;
    if (creatorId && String(userId) === creatorId) {
      return res
        .status(400)
        .json({ message: "Project owner is already on this project" });
    }

    const already = (projectRaw.members || []).some(
      (m) => String(m) === String(userId)
    );
    if (already) {
      return res.status(400).json({ message: "User is already a member" });
    }

    projectRaw.members = projectRaw.members || [];
    projectRaw.members.push(new mongoose.Types.ObjectId(userId));
    await projectRaw.save();

    const populated = await populateProjectTeams(projectRaw);
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** PUT remove member — creator or admin only; cannot remove owner */
const removeProjectMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project id" });
    }
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const projectRaw = await Project.findById(id);
    if (!projectRaw) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!canManageProjectMembers(projectRaw, req)) {
      return res
        .status(403)
        .json({ message: "Not allowed to remove members" });
    }

    const creatorId = projectRaw.createdBy
      ? String(projectRaw.createdBy)
      : null;
    if (creatorId && String(userId) === creatorId) {
      return res.status(400).json({ message: "Cannot remove the project owner" });
    }

    projectRaw.members = (projectRaw.members || []).filter(
      (m) => String(m) !== String(userId)
    );
    await projectRaw.save();

    const populated = await populateProjectTeams(projectRaw);
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
};
