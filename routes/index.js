const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerDoc = require("../config/swagger");
const todoRoutes = require("./todoRoutes");
const categoryRoutes = require("./categoryRoutes");

const router = express.Router();

// Add every route file here
router.use("/todos", todoRoutes); // GET, POST, PUT, DELETE /todos
router.use("/categories", categoryRoutes); // GET, POST, PUT, DELETE /categories
router.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDoc)); // API docs page

module.exports = router;
