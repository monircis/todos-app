const express = require("express");
const path = require("path");

const connectDB = require("./config/db");
const sessionMiddleware = require("./config/session");

const pageRoutes = require("./routes/pageRoutes");
const authRoutes = require("./routes/authRoutes");
const todoRoutes = require("./routes/todoRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware (runs on every request) ----------
app.use(express.json()); // read JSON request bodies into req.body
app.use(express.static(path.join(__dirname, "public"))); // style.css, app.js
app.use(sessionMiddleware); // req.session = who is logged in

// ---------- Routes ----------
app.use("/", pageRoutes); // GET / and /login
app.use("/", authRoutes); // /auth/google, /auth/google/callback, /me, /logout
app.use("/todos", todoRoutes); // GET, POST, PUT, DELETE /todos

// ---------- Connect to MongoDB, then start the server ----------
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
