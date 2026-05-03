const Task = require("../models/Task");
const Project = require("../models/Project");
const mongoose = require("mongoose");

async function userCanAccessProject(userId, projectId) {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ createdBy: userId }, { members: userId }],
  });
  return !!project;
}

const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid project id" });
    }
    const allowed = await userCanAccessProject(req.user.id, projectId);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }
    const tasks = await Task.find({ project: projectId })
      .populate("createdBy", "name email")
      .populate("project", "title")
      .sort({ updatedAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, status, project } = req.body;
    if (!project) {
      return res.status(400).json({ message: "Project is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({ message: "Invalid project id" });
    }
    const allowed = await userCanAccessProject(req.user.id, project);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }
    const task = await Task.create({
      title,
      description: description || "",
      dueDate: dueDate || undefined,
      status: status || "todo",
      project,
      createdBy: req.user.id,
    });
    const populated = await Task.findById(task._id).populate(
      "createdBy",
      "name email"
    );
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    const allowed = await userCanAccessProject(req.user.id, task.project);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }
    const { title, description, dueDate, status } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (status !== undefined) {
      if (!["todo", "in_progress", "done"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      task.status = status;
    }
    await task.save();
    const populated = await Task.findById(task._id).populate(
      "createdBy",
      "name email"
    );
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const projects = await Project.find({
      $or: [{ createdBy: userId }, { members: userId }],
    }).select("_id");
    const projectIds = projects.map((p) => p._id);
    const tasks = await Task.find({ project: { $in: projectIds } });
    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "done").length;
    const pending = tasks.filter(
      (t) => t.status === "todo" || t.status === "in_progress"
    ).length;
    const overdue = tasks.filter((t) => {
      if (t.status === "done" || !t.dueDate) return false;
      return new Date(t.dueDate) < now;
    }).length;

    res.json({ total, completed, pending, overdue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getTasksByProject,
  createTask,
  updateTask,
  getDashboardStats,
};
