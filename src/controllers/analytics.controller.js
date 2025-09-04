const Post = require("../models/Post");

exports.topAuthors = async (req, res) => {
    const data = await Post.aggregate([
        { $group: { _id: "$author", posts: { $sum: 1 } } },
        { $sort: { posts: -1 } },
        { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "author" } },
        { $unwind: "$author" },
        { $project: { _id: 0, authorId: "$author._id", author: "$author.name", posts: 1 } },
    ]);
    res.json(data);
};

exports.mostCommented = async (req, res) => {
    const top = await Post.find().select("title commentCount createdAt").sort({ commentCount: -1 }).limit(5).lean();
    res.json(top);
};

exports.postsPerDay = async (req, res) => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const data = await Post.aggregate([
        { $match: { createdAt: { $gte: start } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
    ]);

    const map = new Map();
    data.forEach((d) => map.set(d._id, d.count));

    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        days.push({ date: key, count: map.get(key) || 0 });
    }

    res.json(days);
};
