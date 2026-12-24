// Only allow logged-in users to continue.
// Put this in front of any route that needs a logged-in user.
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please log in first" });
  }
  next(); // logged in: go on to the controller
}

module.exports = requireLogin;
