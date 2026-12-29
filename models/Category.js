const mongoose = require("mongoose");

// Used when a todo is created without a category. It can't be renamed or deleted.
const DEFAULT_CATEGORY = "Personal";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
  },
  { timestamps: true }
);

// No two categories can have the same name ("Work" and "work" count as the same)
categorySchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
module.exports.DEFAULT_CATEGORY = DEFAULT_CATEGORY;
