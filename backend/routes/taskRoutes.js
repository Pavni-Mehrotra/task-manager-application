const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const {
  getTasksByProject,
  createTask,
  updateTask,
  getDashboardStats,
} = require("../controllers/taskController");

router.get("/stats", auth, getDashboardStats);
router.get("/project/:projectId", auth, getTasksByProject);
router.post("/", auth, createTask);
router.patch("/:id", auth, updateTask);

module.exports = router;
