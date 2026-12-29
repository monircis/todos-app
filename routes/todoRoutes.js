const express = require("express");
const todoController = require("../controllers/todoController");
const validateId = require("../middleware/validateId");

const router = express.Router();

// These paths are added to "/todos" (see index.js)
router.get("/", todoController.getTodos);
router.post("/", todoController.createTodo);
router.put("/:id", validateId("Todo"), todoController.updateTodo);
router.delete("/:id", validateId("Todo"), todoController.deleteTodo);

module.exports = router;
