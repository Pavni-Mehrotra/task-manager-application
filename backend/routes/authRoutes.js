const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");


const {
  registerUser,
  loginUser,
  getMe,
} = require("../controllers/authController");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Current user
router.get("/me", authMiddleware, getMe);

module.exports = router;