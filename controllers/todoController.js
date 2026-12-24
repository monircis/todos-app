const mongoose = require("mongoose");
const Todo = require("../models/Todo");
const { CATEGORIES } = require("../models/Todo");

// Every query filters by userId, so users only see their own todos.

// GET /todos/categories — the list of allowed categories (used by the page's dropdowns)
exports.getCategories = (req, res) => {
  res.json(CATEGORIES);
};

// GET /todos — list my todos
exports.getTodos = async (req, res) => {
  const todos = await Todo.find({ userId: req.session.userId });
  res.json(todos);
};

// POST /todos — create a todo
exports.createTodo = async (req, res) => {
  const { title, category } = req.body || {};
  if (!title) return res.status(400).json({ error: "title is required" });
  if (category !== undefined && !CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Unknown category" });
  }

  // If no category is sent, the model uses its default ("Personal")
  const todo = await Todo.create({ title, category, userId: req.session.userId });
  res.status(201).json(todo);
};

// PUT /todos/:id — change the title, completed and/or category
exports.updateTodo = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Todo not found" });
  }

  const { title, completed, category } = req.body || {};
  if (category !== undefined && !CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Unknown category" });
  }

  const changes = {};
  if (title !== undefined) changes.title = title;
  if (completed !== undefined) changes.completed = Boolean(completed);
  if (category !== undefined) changes.category = category;

  const todo = await Todo.findOneAndUpdate(
    { _id: req.params.id, userId: req.session.userId },
    changes,
    { returnDocument: "after" } // return the updated todo
  );
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
};

// DELETE /todos/:id — delete a todo
exports.deleteTodo = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Todo not found" });
  }

  const todo = await Todo.findOneAndDelete({
    _id: req.params.id,
    userId: req.session.userId,
  });
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.status(204).end();
};
