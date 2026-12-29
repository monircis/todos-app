const Todo = require("../models/Todo");
const { categoryExists } = require("../helpers/categoryHelper");

// GET /todos — list all todos
exports.getTodos = async (req, res) => {
  const todos = await Todo.find();
  res.json(todos);
};

// POST /todos — create a todo
exports.createTodo = async (req, res) => {
  const { title, category } = req.body || {};
  if (!title) return res.status(400).json({ error: "title is required" });
  if (category !== undefined && !(await categoryExists(category))) {
    return res.status(400).json({ error: "Unknown category" });
  }

  // If no category is sent, the model uses its default ("Personal")
  const todo = await Todo.create({ title, category });
  res.status(201).json(todo);
};

// PUT /todos/:id — change the title, completed and/or category
exports.updateTodo = async (req, res) => {
  const { title, completed, category } = req.body || {};
  if (category !== undefined && !(await categoryExists(category))) {
    return res.status(400).json({ error: "Unknown category" });
  }

  const changes = {};
  if (title !== undefined) changes.title = title;
  if (completed !== undefined) changes.completed = Boolean(completed);
  if (category !== undefined) changes.category = category;

  const todo = await Todo.findByIdAndUpdate(
    req.params.id,
    changes,
    { returnDocument: "after" } // return the updated todo
  );
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
};

// DELETE /todos/:id — delete a todo
exports.deleteTodo = async (req, res) => {
  const todo = await Todo.findByIdAndDelete(req.params.id);
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.status(204).end();
};
