require("dotenv").config();
const express = require("express");
const db = require("./app/config/db");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");

const app = express();
db(); // Connect to MongoDB

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// ✅ Serve uploads from project_root/uploads
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Serve static files from public/
app.use(express.static(path.join(__dirname, "public"))); 


app.use(expressLayouts);
app.set("layout", "layouts/main");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// session + flash setup
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(flash());

// Make flash messages available in all views
app.use((req, res, next) => {
  res.locals.messages = {
    error: req.flash("error"),
    success: req.flash("success"),
  };
  next();
});

// Make current path available in views
app.use((req, res, next) => {
  res.locals.path = req.path;
  next();
});

// ✅ Attach user globally for authentication & role checking
const { attachUser } = require("./app/middleware/authMiddleware");
app.use(attachUser);

// Routes
const authRoutes = require("./app/routes/auth");
app.use(authRoutes);

const readerRoutes = require("./app/routes/reader");
app.use("/reader", readerRoutes);

const adminRoutes = require("./app/routes/admin");
app.use("/admin", adminRoutes);

const authorRoutes = require("./app/routes/author");
app.use("/author", authorRoutes);



// Start server
const port =3005  || process.env.PORT  ;
app.listen(port, () => {
  console.log(`App is running on port ${port}`);
});
