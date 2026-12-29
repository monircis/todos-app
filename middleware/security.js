const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

// Websites allowed to call this API from a browser (comma-separated in .env)
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Runs on every request, in this order
module.exports = [
  // Adds safe HTTP headers and hides "X-Powered-By: Express"
  helmet(),

  // Browsers block every other website from reading our responses
  cors({ origin: allowedOrigins }),

  // Each IP address can make 100 requests per minute, then gets a 429 error
  rateLimit({
    windowMs: 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later" },
  }),

  // Read JSON bodies into req.body, but reject anything bigger than 10 KB
  express.json({ limit: "100kb" }),
];
