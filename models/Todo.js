const mongoose = require("mongoose");

// The categories a todo can have. Change this list to add or remove categories.
const CATEGORIES = ["Personal", "Work", "Shopping", "Health", "Other"];

// Each todo belongs to one user
const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    // enum = the value must be one of the CATEGORIES
    category: { type: String, enum: CATEGORIES, default: "Personal" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

const Todo = mongoose.model("Todo", todoSchema);

module.exports = Todo;
module.exports.CATEGORIES = CATEGORIES;
