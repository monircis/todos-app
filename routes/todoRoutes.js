const express = require("express");
const todoController = require("../controllers/todoController");
const requireLogin = require("../middleware/requireLogin");

const router = express.Router();

// All todo routes need a logged-in user
router.use(requireLogin);

// These paths are added to "/todos" (see index.js)
router.get("/categories", todoController.getCategories); // keep above any "/:id" route
router.get("/", todoController.getTodos);
router.post("/", todoController.createTodo);
router.put("/:id", todoController.updateTodo);
router.delete("/:id", todoController.deleteTodo);

module.exports = router;
