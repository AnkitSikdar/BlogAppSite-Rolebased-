// models/Article.js
const mongoose = require('mongoose');

const slugify = (s) =>
  s.toString().toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

const articleSchema = new mongoose.Schema({
  title:    { type: String, required: true, trim: true },
  slug:     { type: String, required: true, unique: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  content:  { type: String, required: true },
  image:    { type: String },
  author:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
  type: String,
  enum: ["draft", "published"], // ✅ now "draft" is valid
  default: "draft"
},
  isDeleted:{ type: Boolean, default: false }
}, { timestamps: true });

articleSchema.pre('validate', function(next) {
  if (this.title && !this.slug) {
    const base = slugify(this.title);
    this.slug = `${base}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  next();
});

module.exports = mongoose.model('Article', articleSchema);
