const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function attachUser(req, res, next) {
  try {
    const accessToken = req.cookies.accessToken;
    if (!accessToken) {
      req.user = null;
      res.locals.currentUser = null;
      res.locals.savedCount = 0;
      return next();
    }

    jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET, async (err, payload) => {
      if (err) {
        // Access token expired -> try refresh
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
          req.user = null;
          res.locals.currentUser = null;
          return next();
        }

        try {
          const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
          const user = await User.findById(decoded.id).select("-password");
          if (!user || user.refreshToken !== refreshToken) {
            req.user = null;
            return next();
          }

          // Issue new access token
          const newAccessToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: "15m" }
          );
          res.cookie("accessToken", newAccessToken, { httpOnly: true, maxAge: 15 * 60 * 1000 });

          req.user = user;
          res.locals.currentUser = user;
          res.locals.savedCount = user.savedArticles ? user.savedArticles.length : 0;
          return next();
        } catch (refreshErr) {
          req.user = null;
          return next();
        }
      } else {
        const user = await User.findById(payload.id).select("-password");
        req.user = user || null;
        res.locals.currentUser = req.user;
        res.locals.savedCount = user && user.savedArticles ? user.savedArticles.length : 0;
        return next();
      }
    });
  } catch (err) {
    req.user = null;
    res.locals.currentUser = null;
    res.locals.savedCount = 0;
    return next();
  }
}

function requireAuth(req, res, next) {
  if (req.user) return next();
  req.flash("error", "You must be logged in to access that page");
  return res.redirect("/login");
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user && req.user.role === role) return next();
    req.flash("error", "You are not authorized to view that page");
    return res.status(403).redirect("/");
  };
}

module.exports = { attachUser, requireAuth, requireRole };
