const Article = require("../models/Article");
const Category = require("../models/Category");
const fs = require("fs");
const path = require("path");

class AuthorController {
  // ---------------- DASHBOARD ----------------
  static async dashboard(req, res) {
    try {
      const totalArticles = await Article.countDocuments({ author: req.user._id, isDeleted: false });
      const publishedArticles = await Article.countDocuments({ author: req.user._id, status: "published", isDeleted: false });
      const draftArticles = await Article.countDocuments({ author: req.user._id, status: "draft", isDeleted: false });

      return res.render("author/dashboard", {
        title: "Author Dashboard",
        totalArticles,
        publishedArticles,
        draftArticles,
      });
    } catch (err) {
      console.error("Author Dashboard Error:", err);
      req.flash("error", "Unable to load dashboard");
      return res.redirect("/");
    }
  }

  // ---------------- LIST ARTICLES ----------------
  static async listArticles(req, res) {
    try {
      const articles = await Article.find({ author: req.user._id, isDeleted: false })
        .populate("category", "name");

      return res.render("author/articles", { title: "My Articles", articles });
    } catch (err) {
      console.error("List Articles Error:", err);
      req.flash("error", "Unable to load articles");
      return res.redirect("/author");
    }
  }

  // ---------------- CREATE ARTICLE ----------------
  static async showCreateForm(req, res) {
    try {
      const categories = await Category.find({ isDeleted: false });
      return res.render("author/createArticle", { title: "Create Article", categories });
    } catch (err) {
      console.error("Show Create Form Error:", err);
      req.flash("error", "Unable to load form");
      return res.redirect("/author/articles");
    }
  }

  static async createArticle(req, res) {
    try {
      const { title, category, content, status } = req.body;
      const image = req.file ? req.file.filename : null;

      const article = new Article({
        title,
        slug: title.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now(),
        category,
        content,
        image,
        author: req.user._id,
        status,
      });

      await article.save();
      req.flash("success", "Article created successfully");
      return res.redirect("/author/articles");
    } catch (err) {
      console.error("Create Article Error:", err);
      req.flash("error", "Unable to create article");
      return res.redirect("/author/articles");
    }
  }

  // ---------------- EDIT ARTICLE ----------------
  static async showEditForm(req, res) {
    try {
      const article = await Article.findOne({ _id: req.params.id, author: req.user._id, isDeleted: false });
      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/author/articles");
      }

      const categories = await Category.find({ isDeleted: false });
      return res.render("author/editArticle", { title: "Edit Article", article, categories });
    } catch (err) {
      console.error("Show Edit Form Error:", err);
      req.flash("error", "Unable to load edit form");
      return res.redirect("/author/articles");
    }
  }

  static async updateArticle(req, res) {
    try {
      const { title, category, content, status } = req.body;
      const article = await Article.findOne({ _id: req.params.id, author: req.user._id, isDeleted: false });
      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/author/articles");
      }

      // ✅ If new image uploaded, remove old one
      if (req.file) {
        if (article.image) {
          const oldPath = path.join(process.cwd(), "uploads", article.image); // fixed path
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        article.image = req.file.filename;
      }

      article.title = title;
      article.slug = title.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now();
      article.category = category;
      article.content = content;
      article.status = status;

      await article.save();
      req.flash("success", "Article updated successfully");
      return res.redirect("/author/articles");
    } catch (err) {
      console.error("Update Article Error:", err);
      req.flash("error", "Unable to update article");
      return res.redirect("/author/articles");
    }
  }

  // ---------------- TOGGLE STATUS ----------------
  static async togglePublish(req, res) {
    try {
      const article = await Article.findOne({ _id: req.params.id, author: req.user._id, isDeleted: false });
      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/author/articles");
      }

      article.status = article.status === "published" ? "draft" : "published";
      await article.save();

      req.flash("success", `Article ${article.status === "published" ? "published" : "unpublished"} successfully`);
      return res.redirect("/author/articles");
    } catch (err) {
      console.error("Toggle Publish Error:", err);
      req.flash("error", "Unable to update status");
      return res.redirect("/author/articles");
    }
  }

  // ---------------- DELETE ARTICLE ----------------
  static async deleteArticle(req, res) {
    try {
      const article = await Article.findOne({ _id: req.params.id, author: req.user._id, isDeleted: false });
      if (!article) {
        req.flash("error", "Article not found");
        return res.redirect("/author/articles");
      }

      // ✅ Remove image file if exists
      if (article.image) {
        const imagePath = path.join(process.cwd(), "uploads", article.image); // fixed path
        if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
      }

      article.isDeleted = true;
      await article.save();

      req.flash("success", "Article deleted successfully");
      return res.redirect("/author/articles");
    } catch (err) {
      console.error("Delete Article Error:", err);
      req.flash("error", "Unable to delete article");
      return res.redirect("/author/articles");
    }
  }

  // ---------------- PROFILE ----------------
static async profile(req, res) {
  try {
    return res.render("author/profile", {
      title: "My Profile",
    });
  } catch (err) {
    console.error("Profile Error:", err);
    req.flash("error", "Unable to load profile");
    return res.redirect("/author");
  }
}
}

module.exports = AuthorController;
