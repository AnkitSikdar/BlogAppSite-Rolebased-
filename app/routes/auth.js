const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/AuthController");
const { requireAuth } = require("../middleware/authMiddleware");

// Registration
router.get("/register", AuthController.showRegister);
router.post("/register", AuthController.register);

// Login
router.get("/login", AuthController.showLogin);
router.post("/login", AuthController.login);

// Refresh token
router.post("/refresh", AuthController.refresh);

// Logout
router.get("/logout", requireAuth, AuthController.logout);

module.exports = router;
