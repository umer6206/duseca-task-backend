const mongoose = require("mongoose");
const Post = require("../models/Post");
const Comment = require("../models/Comment");

exports.createPost = async (req, res) => {
    const { title, content } = req.body;
    const post = await Post.create({ title, content, author: req.user?.id });
    res.status(201).json(post);
};

exports.addComment = async (req, res) => {
    const { postId } = req.params;
    const { text } = req.body;

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const comment = await Comment.create([{ post: postId, commenter: req.user?.id, text }], { session });
        await Post.updateOne({ _id: postId }, { $inc: { commentCount: 1 } }, { session });
        await session.commitTransaction();
        res.status(201).json(comment[0]);
    } catch (e) {
        await session.abortTransaction();
        throw e;
    } finally {
        session.endSession();
    }
};

exports.getPosts = async (req, res) => {
    const { page = "1", limit = "10", q = "", author } = req.query;
    const p = Math.max(parseInt(page), 1);
    const l = Math.min(Math.max(parseInt(limit), 1), 50);

    const match = {};
    if (q) match.title = { $regex: q, $options: "i" };
    if (author) match.author = { $regex: author, $options: "i" };

    const [items, total] = await Promise.all([
        Post.find(match)
            .select("title author content createdAt commentCount")
            .sort({ createdAt: -1 })
            .skip((p - 1) * l)
            .limit(l)
            .populate("author", "name")
            .lean(),
        Post.countDocuments(match),
    ]);

    res.json({ items, page: p, limit: l, total, totalPages: Math.ceil(total / l) });
};


// Get paginated comments for a post
exports.getComments = async (req, res) => {
    const { postId } = req.params;
    const { page = 1, limit = 5 } = req.query;
    const p = Math.max(parseInt(page), 1);
    const l = Math.min(Math.max(parseInt(limit), 1), 20);

    const [comments, total] = await Promise.all([
        Comment.find({ post: postId })
            .populate("commenter", "name")
            .sort({ createdAt: -1 })
            .skip((p - 1) * l)
            .limit(l)
            .lean(),
        Comment.countDocuments({ post: postId }),
    ]);

    res.json({ comments, page: p, limit: l, total, totalPages: Math.ceil(total / l) });
};

