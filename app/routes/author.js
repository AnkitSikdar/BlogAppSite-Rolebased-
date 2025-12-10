const express = require("express");
const router = express.Router();
const AuthorController = require("../controllers/AuthorController");
const { requireAuth, requireRole } = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

// ---------------- Multer config ----------------
// Save all uploaded files into: blog_app_2/uploads/
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), "uploads")); // ✅ uploads folder at root
  },
  filename: function (req, file, cb) {
    // unique filename: timestamp + original extension
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Dashboard
router.get("/", requireAuth, requireRole("author"), AuthorController.dashboard);
router.get("/dashboard", requireAuth, requireRole("author"), AuthorController.dashboard);

// Articles
router.get("/articles", requireAuth, requireRole("author"), AuthorController.listArticles);
router.get("/articles/create", requireAuth, requireRole("author"), AuthorController.showCreateForm);
router.post("/articles/create", requireAuth, requireRole("author"), upload.single("image"), AuthorController.createArticle);
router.get("/articles/edit/:id", requireAuth, requireRole("author"), AuthorController.showEditForm);
router.post("/articles/edit/:id", requireAuth, requireRole("author"), upload.single("image"), AuthorController.updateArticle);
router.post("/articles/toggle/:id", requireAuth, requireRole("author"), AuthorController.togglePublish);
router.post("/articles/delete/:id", requireAuth, requireRole("author"), AuthorController.deleteArticle);

// Profile
router.get("/profile", requireAuth, requireRole("author"), AuthorController.profile);

module.exports = router;
