// No route matched the request
function notFound(req, res) {
  res.status(404).json({ error: "Route not found" });
}

// Express knows this is an error handler because it has 4 parameters
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

   if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: "Invalid data" });
  }
   if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }

   console.error(err);
  res.status(500).json({ error: "Something went wrong" });
}

module.exports = { notFound, errorHandler };
