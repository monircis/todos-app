const path = require("path");

const viewsFolder = path.join(__dirname, "..", "views");

// Home page: show the todo list if logged in, otherwise go to the login page
exports.showHome = (req, res) => {
  if (!req.session.userId) return res.redirect("/login");
  res.sendFile(path.join(viewsFolder, "todos.html"));
};

// Login page
exports.showLogin = (req, res) => {
  if (req.session.userId) return res.redirect("/"); // already logged in
  res.sendFile(path.join(viewsFolder, "login.html"));
};
