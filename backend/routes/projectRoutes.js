const express = require("express");
const router = express.Router();


const auth = require("../middleware/authMiddleware");
const {
  createProject,
  getProjects,
  getProjectById,
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
} = require("../controllers/projectController");

// Authenticated users can create projects
router.post("/", auth, createProject);

router.get("/", auth, getProjects);

router.put("/:id/add-member", auth, addProjectMember);
router.put("/:id/remove-member", auth, removeProjectMember);
router.get("/:id/members", auth, getProjectMembers);

router.get("/:id", auth, getProjectById);

module.exports = router;