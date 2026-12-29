const mongoose = require("mongoose");
const { DEFAULT_CATEGORY } = require("./Category");

const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    // The name of a category from the categories collection (checked in todoController)
    category: { type: String, default: DEFAULT_CATEGORY },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Todo", todoSchema);
