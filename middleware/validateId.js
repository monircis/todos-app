const mongoose = require("mongoose");

//   the request if the id in the URL is not a valid   id
 
const validateId = (name) => (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: `${name} not found` });
  }
  next();
};

module.exports = validateId;
