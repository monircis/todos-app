const session = require("express-session");
const { MongoStore } = require("connect-mongo");

// Sessions remember who is logged in (using a cookie in the browser)
module.exports = session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  // Save sessions in MongoDB (not in server memory),
  // so users stay logged in when the server restarts.
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
  // httpOnly: JavaScript in the browser cannot access the session cookie through document.cookie
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 }, // 1 day
});
