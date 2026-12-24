const express = require("express");
const pageController = require("../controllers/pageController");

const router = express.Router();

router.get("/", pageController.showHome);
router.get("/login", pageController.showLogin);

module.exports = router;
