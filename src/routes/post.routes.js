const router = require("express").Router();
const { createPost, addComment, getPosts, getComments } = require("../controllers/post.controller");
const { requireAuth } = require("../middleware/auth");

router.post("/", requireAuth, createPost);
router.post("/:postId/comments", requireAuth, addComment);
router.get("/:postId/comments", getComments);
router.get("/", getPosts);

module.exports = router;
