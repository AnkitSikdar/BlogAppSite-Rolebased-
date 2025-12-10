const Joi = require("joi");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

class AuthController {
  // ---------------- REGISTER ----------------
  static async showRegister(req, res) {
    return res.render("auth/register", { title: "Register" });
  }

  static async register(req, res) {
    try {
      const schema = Joi.object({
        username: Joi.string().min(3).max(30).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        role: Joi.string().valid("admin", "author", "reader").default("reader"),
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        req.flash("error", error.details[0].message);
        return res.redirect("/register");
      }

      const { username, email, password, role } = value;

      const exists = await User.findOne({ email });
      if (exists) {
        req.flash("error", "Email already registered");
        return res.redirect("/register");
      }

      const hashed = await bcrypt.hash(password, 10);
      const user = new User({ username, email, password: hashed, role });
      await user.save();

      req.flash("success", "Registration successful. Please log in.");
      return res.redirect("/login");
    } catch (err) {
      console.error("Register error:", err);
      req.flash("error", "Server error during registration");
      return res.redirect("/register");
    }
  }

  // ---------------- LOGIN ----------------
  static async showLogin(req, res) {
    return res.render("auth/login", { title: "Login" });
  }

  static async login(req, res) {
    try {
      const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        req.flash("error", error.details[0].message);
        return res.redirect("/login");
      }

      const { email, password } = value;
      const user = await User.findOne({ email, isDeleted: false });
      if (!user) {
        req.flash("error", "Invalid credentials");
        return res.redirect("/login");
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        req.flash("error", "Invalid credentials");
        return res.redirect("/login");
      }

      // ✅ Tokens
      const accessToken = jwt.sign(
        { id: user._id, role: user.role },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
      );
      const refreshToken = jwt.sign(
        { id: user._id, role: user.role },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" }
      );

      // ✅ Save refresh token in DB
      user.refreshToken = refreshToken;
      await user.save();

      // ✅ Set cookies
      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        maxAge: 15 * 60 * 1000,
      });
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      // ✅ Redirect by role
      if (user.role === "admin") return res.redirect("/admin");
      if (user.role === "author") return res.redirect("/author");
      if (user.role === "reader") return res.redirect("/reader/dashboard");
      return res.redirect("/");
    } catch (err) {
      console.error("Login error:", err);
      req.flash("error", "Server error during login");
      return res.redirect("/login");
    }
  }

  // ---------------- REFRESH ----------------
  static async refresh(req, res) {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) return res.status(401).json({ message: "No refresh token" });

      const user = await User.findOne({ refreshToken });
      if (!user) return res.status(403).json({ message: "Invalid refresh token" });

      jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, payload) => {
        if (err) return res.status(403).json({ message: "Expired refresh token" });

        const newAccessToken = jwt.sign(
          { id: user._id, role: user.role },
          process.env.ACCESS_TOKEN_SECRET,
          { expiresIn: "15m" }
        );

        res.cookie("accessToken", newAccessToken, {
          httpOnly: true,
          maxAge: 15 * 60 * 1000,
        });

        return res.json({ accessToken: newAccessToken });
      });
    } catch (err) {
      console.error("Refresh error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  }

  // ---------------- LOGOUT ----------------
  static async logout(req, res) {
    try {
      const user = await User.findById(req.user?._id);
      if (user) {
        user.refreshToken = null;
        await user.save();
      }

      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");
      req.flash("success", "Logged out successfully");
      return res.redirect("/login");
    } catch (err) {
      console.error("Logout error:", err);
      req.flash("error", "Error during logout");
      return res.redirect("/");
    }
  }
}

module.exports = AuthController;
