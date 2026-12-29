const Category = require("../models/Category");

// Is this usable as a category name? (text that isn't empty)
const isValidName = (name) => typeof name === "string" && name.trim() !== "";

// Is this the name of a saved category? (must be text, so nobody can send a MongoDB query)
const categoryExists = async (name) =>
  typeof name === "string" && Boolean(await Category.exists({ name }));

module.exports = { isValidName, categoryExists };
