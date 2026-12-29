const express = require("express");

const connectDB = require("./config/db");
const security = require("./middleware/security");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const routes = require("./routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(security); // headers, CORS, rate limit, JSON body size limit

app.use("/", routes); // all routes are in routes/index.js

// Keep these two last
app.use(notFound);
app.use(errorHandler);

// ---------- Connect to MongoDB, then start the server ----------
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Could not start the server:", err.message);
    process.exit(1);
  });
