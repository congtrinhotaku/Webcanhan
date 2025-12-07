const mongoose = require('mongoose');
const Project = require('../models/Project');
const Tag = require('../models/tag');


exports.getTags = async (req, res) => {
    try {        
        const tags = await Tag.find({});
        res.json(tags);
    } catch (err) {        
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

// Lấy 1 tag theo ID
exports.getTagById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'ID không hợp lệ' });
        }

        const tag = await Tag.findById(id);
        if (!tag) {
            return res.status(404).json({ message: 'Tag không tồn tại' });
        }

        res.json(tag);
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

// ===== PROJECT FUNCTIONS =====

exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find({}).populate('tags', '_id name');
        res.json(projects);
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

// Lấy 1 project theo ID
exports.getProjectById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'ID không hợp lệ' });
        }

        const project = await Project.findById(id).populate('tags', '_id name');
        if (!project) {
            return res.status(404).json({ message: 'Project không tồn tại' });
        }

        res.json(project);
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

// Tìm kiếm projects với nhiều bộ lọc
// Query parameters:
// - search: tìm theo title hoặc shortDescription
// - tags: tìm theo tag IDs (có thể là array)
// - status: tìm theo status (In Progress, Completed, On Hold)
// - page: trang (default: 1)
// - limit: số projects trên một trang (default: 10)
exports.searchProjects = async (req, res) => {
    try {
        const { search, tags, status, page = 1, limit = 10 } = req.query;
        
        // Xây dựng filter object
        let filter = {};

        // Tìm kiếm theo title hoặc shortDescription
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { shortDescription: { $regex: search, $options: 'i' } }
            ];
        }

        // Tìm kiếm theo status
        if (status) {
            filter.status = status;
        }

        // Tìm kiếm theo tags
        if (tags) {
            const tagArray = Array.isArray(tags) ? tags : [tags];
            filter.tags = { $in: tagArray };
        }

        // Tính toán pagination
        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.max(1, parseInt(limit));
        const skip = (pageNum - 1) * limitNum;

        // Lấy tổng số projects
        const total = await Project.countDocuments(filter);

        // Lấy projects với pagination
        const projects = await Project.find(filter)
            .populate('tags', '_id name')
            .skip(skip)
            .limit(limitNum)
            .sort({ createdAt: -1 });

        res.json({
            data: projects,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                pages: Math.ceil(total / limitNum)
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};
// Note: getProjects is defined earlier with .populate('tags') to include tag objects