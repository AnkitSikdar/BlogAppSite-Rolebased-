const Article = require("../models/Article");
const Category = require("../models/Category");
const User = require("../models/User");

class ReaderController {
  // ---------------- DASHBOARD ----------------
  static async dashboard(req, res) {
    try {
      return res.render("reader/dashboard", {
        title: "Reader Dashboard",
        currentUser: req.user,
      });
    } catch (err) {
      console.error("Reader Dashboard Error:", err);
      req.flash("error", "Unable to load dashboard");
      return res.redirect("/");
    }
  }

  // ---------------- PROFILE ----------------
  static async profile(req, res) {
    try {
      return res.render("reader/profile", {
        title: "My Profile",
        currentUser: req.user,
      });
    } catch (err) {
      console.error("Reader Profile Error:", err);
      req.flash("error", "Unable to load profile");
      return res.redirect("/reader/dashboard");
    }
  }

  // ---------------- SAVED ARTICLES ----------------
  static async savedArticles(req, res) {
    try {
      const user = await User.findById(req.user._id).populate("savedArticles");
      return res.render("reader/saved", {
        title: "Saved Articles",
        articles: user.savedArticles,
      });
    } catch (err) {
      console.error("Reader Saved Error:", err);
      req.flash("error", "Unable to load saved articles");
      return res.redirect("/reader/dashboard");
    }
  }

  // ---------------- EXPLORE ----------------
  static async explore(req, res) {
    try {
      const { search, category } = req.query;
      let query = { status: "published", isDeleted: false };

      if (search?.trim()) {
        query.$or = [
          { title: new RegExp(search, "i") },
          { content: new RegExp(search, "i") },
        ];
      }

      if (category) query.category = category;

      const articles = await Article.find(query)
        .populate("author", "username")
        .populate("category", "name")
        .sort({ createdAt: -1 });

      const categories = await Category.find({ isDeleted: false }).sort("name");

      return res.render("reader/explore", {
        title: "Explore Articles",
        articles,
        categories,
        searchQuery: search || "",
        selectedCategory: category || "",
      });
    } catch (err) {
      console.error("Reader Explore Error:", err);
      req.flash("error", "Unable to load articles");
      return res.redirect("/reader/dashboard");
    }
  }

  // ---------------- ARTICLE DETAIL ----------------
static async detail(req, res) {
  try {
    const slug = req.params.slug;

    const article = await Article.findOne({
      slug,
      status: "published",
      isDeleted: false
    })
      .populate("author", "username")
      .populate("category", "name");

    if (!article) {
      req.flash("error", "Article not found");
      return res.redirect("/reader/explore");
    }

    // ✅ Ensure currentUser has savedArticles loaded
    let currentUser = req.user;
    if (currentUser) {
      currentUser = await User.findById(currentUser._id).populate("savedArticles", "_id");
    }

    return res.render("reader/detail", {
      title: article.title,
      article,
      currentUser
    });
  } catch (err) {
    console.error("Reader Detail Error:", err);
    req.flash("error", "Unable to load article");
    return res.redirect("/reader/explore");
  }
}

  // ---------------- TOGGLE SAVE ----------------
 
// Toggle save/unsave
static async toggleSave(req, res) {
  try {
    const articleId = req.params.id;

    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    let action;

    if (user.savedArticles.includes(articleId)) {
      // ✅ Remove with $pull
      await User.updateOne(
        { _id: userId },
        { $pull: { savedArticles: articleId } }
      );
      action = "unsaved";
    } else {
      // ✅ Add with $addToSet (prevents duplicates)
      await User.updateOne(
        { _id: userId },
        { $addToSet: { savedArticles: articleId } }
      );
      action = "saved";
    }

    // ✅ Get fresh count
    const updatedUser = await User.findById(userId);
    const count = updatedUser.savedArticles.length;

    // ✅ AJAX response
    if (req.xhr) {
      return res.json({ success: true, action, count });
    }

    req.flash("success", `Article ${action} successfully`);
    return res.redirect("back");
  } catch (err) {
    console.error("Toggle Save Error:", err);
    if (req.xhr) {
      return res.json({ success: false, message: "Unable to update saved articles" });
    }
    req.flash("error", "Unable to update saved articles");
    return res.redirect("back");
  }
}




}

module.exports = ReaderController;
