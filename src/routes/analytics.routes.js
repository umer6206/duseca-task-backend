const router = require("express").Router();
const { topAuthors, mostCommented, postsPerDay } = require("../controllers/analytics.controller");

router.get("/top-authors", topAuthors);
router.get("/most-commented", mostCommented);
router.get("/posts-per-day", postsPerDay);

module.exports = router;
