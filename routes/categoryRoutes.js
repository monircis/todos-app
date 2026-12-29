const express = require("express");
const categoryController = require("../controllers/categoryController");
const validateId = require("../middleware/validateId");

const router = express.Router();

// These paths are added to "/categories" (see routes/index.js)
router.get("/", categoryController.getCategories);
router.post("/", categoryController.createCategory);
router.put("/:id", validateId("Category"), categoryController.updateCategory);
router.delete("/:id", validateId("Category"), categoryController.deleteCategory);

module.exports = router;
