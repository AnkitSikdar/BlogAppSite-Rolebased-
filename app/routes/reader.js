const express = require("express");
const router = express.Router();
const ReaderController = require("../controllers/ReaderController");
const { requireAuth, requireRole } = require("../middleware/authMiddleware");

// Dashboard
router.get("/dashboard", requireAuth, requireRole("reader"), ReaderController.dashboard);

// Profile
router.get("/profile", requireAuth, requireRole("reader"), ReaderController.profile);

// Saved articles
router.get("/saved", requireAuth, requireRole("reader"), ReaderController.savedArticles);

// Reader homepage = explore but sorted latest
router.get("/home", requireAuth, requireRole("reader"), ReaderController.explore);

// Explore
router.get("/explore", requireAuth, requireRole("reader"), ReaderController.explore);

// Article detail
router.get("/article/:slug", requireAuth, requireRole("reader"), ReaderController.detail);

// Save/Unsave article
// Save/Unsave toggle (✅ single route handles both)
router.post("/articles/save/:id", requireAuth, requireRole("reader"), ReaderController.toggleSave);

module.exports = router;
