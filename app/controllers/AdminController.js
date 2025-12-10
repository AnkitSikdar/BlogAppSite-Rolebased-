const User = require("../models/User");
const Category = require("../models/Category");
const Article = require("../models/Article");
const fs = require("fs");
const path = require("path");

class AdminController {
  // ---------------- DASHBOARD ----------------
  static async dashboard(req, res) {
    try {
      const totalUsers = await User.countDocuments({ isDeleted: false });
      const totalCategories = await Category.countDocuments({ isDeleted: false });
      const totalArticles = await Article.countDocuments({ isDeleted: false });

      return res.render("admin/dashboard", {
        title: "Admin Dashboard",
        totalUsers,
        totalCategories,
        totalArticles,
      });
    } catch (err) {
      console.error("Admin Dashboard Error:", err);
      req.flash("error", "Unable to load dashboard");
      return res.redirect("/");
    }
  }

  // ---------------- USERS ----------------
  static async listUsers(req, res) {
    try {
      const users = await User.find({ isDeleted: false });
      return res.render("admin/users", { title: "Users", users });
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to load users");
      return res.redirect("/admin");
    }
  }

  static async createUserPage(req, res) {
    return res.render("admin/createUser", { title: "Create User" });
  }

  static async createUser(req, res) {
    try {
      const { username, email, password, role } = req.body;

      // Check if email exists
      const exists = await User.findOne({ email });
      if (exists) {
        req.flash("error", "Email already registered");
        return res.redirect("/admin/users/create");
      }

      // Hash password
      const bcrypt = require("bcrypt");
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create
      const user = new User({ username, email, password: hashedPassword, role });
      await user.save();

      req.flash("success", "User created successfully");
      return res.redirect("/admin/users");
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to create user");
      return res.redirect("/admin/users/create");
    }
  }

  static async editUserPage(req, res) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        req.flash("error", "User not found");
        return res.redirect("/admin/users");
      }
      return res.render("admin/editUser", { title: "Edit User", user });
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to edit user");
      return res.redirect("/admin/users");
    }
  }

  static async updateUser(req, res) {
    try {
      const { username, email, role } = req.body;
      await User.findByIdAndUpdate(req.params.id, { username, email, role });
      req.flash("success", "User updated successfully");
      return res.redirect("/admin/users");
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to update user");
      return res.redirect("/admin/users");
    }
  }

  static async deleteUser(req, res) {
    try {
      const userId = req.params.id;

      // ✅ Prevent admin from deleting their own account
      if (req.user._id.toString() === userId) {
        req.flash("error", "You cannot delete your own account!");
        return res.redirect("/admin/users");
      }

      const user = await User.findById(userId);
      if (!user) {
        req.flash("error", "User not found");
        return res.redirect("/admin/users");
      }

      // 👉 (Optional) Prevent deleting other admins too
      // if (user.role === "admin") {
      //   req.flash("error", "You cannot delete another admin!");
      //   return res.redirect("/admin/users");
      // }

      // Soft delete
      user.isDeleted = true;
      await user.save();

      req.flash("success", "User deleted successfully");
      return res.redirect("/admin/users");
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to delete user");
      return res.redirect("/admin/users");
    }
  }

  // ---------------- CATEGORIES ----------------
  static async listCategories(req, res) {
    try {
      const categories = await Category.find({ isDeleted: false });
      return res.render("admin/categories", { title: "Categories", categories });
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to load categories");
      return res.redirect("/admin");
    }
  }

  static async createCategory(req, res) {
    try {
      const { name } = req.body;
      await Category.create({ name });
      req.flash("success", "Category created successfully");
      return res.redirect("/admin/categories");
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to create category");
      return res.redirect("/admin/categories");
    }
  }

  static async editCategoryPage(req, res) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        req.flash("error", "Category not found");
        return res.redirect("/admin/categories");
      }
      return res.render("admin/editCategory", { title: "Edit Category", category });
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to edit category");
      return res.redirect("/admin/categories");
    }
  }

  static async updateCategory(req, res) {
    try {
      const { name } = req.body;
      await Category.findByIdAndUpdate(req.params.id, { name });
      req.flash("success", "Category updated successfully");
      return res.redirect("/admin/categories");
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to update category");
      return res.redirect("/admin/categories");
    }
  }

  static async deleteCategory(req, res) {
    try {
      await Category.findByIdAndUpdate(req.params.id, { isDeleted: true });
      req.flash("success", "Category deleted successfully");
      return res.redirect("/admin/categories");
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to delete category");
      return res.redirect("/admin/categories");
    }
  }

  // ---------------- ARTICLES ----------------
  static async listArticles(req, res) {
    try {
      const articles = await Article.find({ isDeleted: false })
        .populate("author", "username")
        .populate("category", "name");
      return res.render("admin/articles", { title: "Articles", articles });
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to load articles");
      return res.redirect("/admin");
    }
  }

  static async createArticlePage(req, res) {
    try {
      const categories = await Category.find({ isDeleted: false });
      const authors = await User.find({ role: "author", isDeleted: false });
      return res.render("admin/createArticle", { title: "Create Article", categories, authors });
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to load create article page");
      return res.redirect("/admin/articles");
    }
  }

  static async createArticle(req, res) {
    try {
      const { title, category, content, author, status } = req.body;

      const article = new Article({
        title,
        slug: title.toLowerCase().split(" ").join("-") + "-" + Date.now(),
        category,
        content,
        author,
        status,
        image: req.file ? req.file.filename : null,
      });

      await article.save();
      req.flash("success", "Article created successfully");
      return res.redirect("/admin/articles");
    } catch (err) {
      console.error("Create Error:", err);
      req.flash("error", "Unable to create article");
      return res.redirect("/admin/articles");
    }
  }

  static async editArticlePage(req, res) {
    try {
      const article = await Article.findById(req.params.id);
      const categories = await Category.find({ isDeleted: false });
      const authors = await User.find({ role: "author", isDeleted: false });

      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/admin/articles");
      }

      return res.render("admin/editArticle", {
        title: "Edit Article",
        article,
        categories,
        authors,
      });
    } catch (err) {
      console.error("Edit Page Error:", err);
      req.flash("error", "Unable to load edit page");
      return res.redirect("/admin/articles");
    }
  }

  static async updateArticle(req, res) {
    try {
      const { title, category, content, author, status } = req.body;

      const article = await Article.findById(req.params.id);
      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/admin/articles");
      }

      article.title = title;
      article.slug = title.toLowerCase().split(" ").join("-") + "-" + Date.now();
      article.category = category;
      article.content = content;
      article.author = author;
      article.status = status;

      // ✅ Use uploads folder at project root
      const uploadsPath = path.join(__dirname, "../../uploads");

      if (req.file) {
        if (article.image) {
          const oldPath = path.join(uploadsPath, article.image);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        article.image = req.file.filename;
      }

      await article.save();
      req.flash("success", "Article updated successfully");
      return res.redirect("/admin/articles");
    } catch (err) {
      console.error("Update Error:", err);
      req.flash("error", "Unable to update article");
      return res.redirect("/admin/articles");
    }
  }

  static async deleteArticle(req, res) {
    try {
      const article = await Article.findById(req.params.id);
      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/admin/articles");
      }

      const uploadsPath = path.join(__dirname, "../../uploads");

      if (article.image) {
        const oldPath = path.join(uploadsPath, article.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }

      article.isDeleted = true;
      await article.save();

      req.flash("success", "Article deleted successfully");
      return res.redirect("/admin/articles");
    } catch (err) {
      console.error("Delete Error:", err);
      req.flash("error", "Unable to delete article");
      return res.redirect("/admin/articles");
    }
  }

  static async toggleArticleStatus(req, res) {
    try {
      const article = await Article.findById(req.params.id);
      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/admin/articles");
      }

      article.status = article.status === "published" ? "draft" : "published";
      await article.save();

      req.flash("success", "Article status updated successfully");
      return res.redirect("/admin/articles");
    } catch (err) {
      console.error(err);
      req.flash("error", "Unable to update article status");
      return res.redirect("/admin/articles");
    }
  }
}

module.exports = AdminController;
