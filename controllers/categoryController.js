const Category = require("../models/Category");
const Todo = require("../models/Todo");
const { DEFAULT_CATEGORY } = require("../models/Category");
const { isValidName } = require("../helpers/categoryHelper");

// GET /categories — list all categories
exports.getCategories = async (req, res) => {
  res.json(await Category.find());
};

// POST /categories — create a category
exports.createCategory = async (req, res) => {
  const { name } = req.body || {};
  if (!isValidName(name)) return res.status(400).json({ error: "name is required" });

  const category = await Category.create({ name });
  res.status(201).json(category);
};

// PUT /categories/:id — rename a category, and update the todos that use it
exports.updateCategory = async (req, res) => {
  const { name } = req.body || {};
  if (!isValidName(name)) return res.status(400).json({ error: "name is required" });

  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ error: "Category not found" });
  if (category.name === DEFAULT_CATEGORY) {
    return res.status(409).json({ error: "The default category can't be renamed" });
  }

  const oldName = category.name;
  category.name = name;
  await category.save();
  await Todo.updateMany({ category: oldName }, { category: category.name });
  res.json(category);
};

// DELETE /categories/:id — delete a category that no todo is using
exports.deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ error: "Category not found" });
  if (category.name === DEFAULT_CATEGORY) {
    return res.status(409).json({ error: "The default category can't be deleted" });
  }
  if (await Todo.exists({ category: category.name })) {
    return res.status(409).json({ error: "This category is used by one or more todos" });
  }

  await category.deleteOne();
  res.status(204).end();
};
