// models/Category.js
const mongoose = require('mongoose');

const slugify = (s) =>
  s.toString().toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

const categorySchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true, unique: true },
  slug:     { type: String, required: true, unique: true },
  isDeleted:{ type: Boolean, default: false }
}, { timestamps: true });

categorySchema.pre('validate', function(next) {
  if (this.name && !this.slug) this.slug = slugify(this.name);
  next();
});

module.exports = mongoose.model('Category', categorySchema);
