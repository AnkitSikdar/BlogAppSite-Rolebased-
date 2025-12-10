const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();
const AdminController = require("../controllers/AdminController");
const { requireAuth, requireRole } = require("../middleware/authMiddleware");

// Storage engine
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // ✅ Always save to project_root/uploads
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: function (req, file, cb) {
    // ✅ Unique filename: timestamp + original extension
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// Final upload middleware
const upload = multer({ storage });

// Dashboard
router.get("/", requireAuth, requireRole("admin"), AdminController.dashboard);


// Users
router.get("/users", requireAuth, requireRole("admin"), AdminController.listUsers);
// Create User
router.get("/users/create", requireAuth, requireRole("admin"), AdminController.createUserPage);
router.post("/users/create", requireAuth, requireRole("admin"), AdminController.createUser);

router.get("/users/edit/:id", requireAuth, requireRole("admin"), AdminController.editUserPage);
router.post("/users/edit/:id", requireAuth, requireRole("admin"), AdminController.updateUser);
router.get("/users/delete/:id", requireAuth, requireRole("admin"), AdminController.deleteUser);

// Categories
router.get("/categories", requireAuth, requireRole("admin"), AdminController.listCategories);
router.post("/categories/create", requireAuth, requireRole("admin"), AdminController.createCategory);
router.get("/categories/edit/:id", requireAuth, requireRole("admin"), AdminController.editCategoryPage);
router.post("/categories/edit/:id", requireAuth, requireRole("admin"), AdminController.updateCategory);
router.get("/categories/delete/:id", requireAuth, requireRole("admin"), AdminController.deleteCategory);

// Articles
router.get("/articles", requireAuth, requireRole("admin"), AdminController.listArticles);
router.get("/articles/create", requireAuth, requireRole("admin"), AdminController.createArticlePage);
router.post("/articles/create", requireAuth, requireRole("admin"), upload.single("image"), AdminController.createArticle);
router.get("/articles/edit/:id", requireAuth, requireRole("admin"), AdminController.editArticlePage);
router.post("/articles/edit/:id", requireAuth, requireRole("admin"), upload.single("image"), AdminController.updateArticle);
router.post("/articles/delete/:id", requireAuth, requireRole("admin"), AdminController.deleteArticle);
router.post("/articles/toggle-status/:id", requireAuth, requireRole("admin"), AdminController.toggleArticleStatus);

module.exports = router;
