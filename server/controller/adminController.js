const Project = require('../models/Project');
const Tag = require('../models/tag');
const fs = require('fs');
const path = require('path');

// ===== IMAGE UPLOAD =====

// Upload hình ảnh cho project
exports.uploadProjectImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Không có file hình ảnh được tải lên' });
    }

    // Lưu đường dẫn file
    const imageUrl = `/uploads/${req.file.filename}`;

    res.status(201).json({ 
      message: 'Upload hình ảnh thành công', 
      data: { 
        filename: req.file.filename,
        url: imageUrl,
        path: imageUrl
      } 
    });
  } catch (err) {
    // Xóa file nếu có lỗi
    if (req.file) {
      fs.unlink(req.file.path, (unlinkErr) => {
        if (unlinkErr) console.error('Lỗi xóa file:', unlinkErr);
      });
    }
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa hình ảnh
exports.deleteProjectImage = async (req, res) => {
  try {
    const { filename } = req.body;

    if (!filename) {
      return res.status(400).json({ message: 'Tên file không được để trống' });
    }

    const filePath = path.join(__dirname, '../public/uploads', filename);

    // Kiểm tra file tồn tại
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ message: 'Xóa hình ảnh thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ===== TAG MANAGEMENT =====

// Tạo tag mới
exports.createTag = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Tên tag không được để trống' });
    }

    const existingTag = await Tag.findOne({ name });
    if (existingTag) {
      return res.status(409).json({ message: 'Tag này đã tồn tại' });
    }

    const newTag = new Tag({ name });
    await newTag.save();

    res.status(201).json({ message: 'Tạo tag thành công', data: newTag });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Cập nhật tag
exports.updateTag = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Tên tag không được để trống' });
    }

    const tag = await Tag.findById(id);
    if (!tag) {
      return res.status(404).json({ message: 'Tag không tồn tại' });
    }

    // Kiểm tra xem tên mới đã tồn tại chưa (ngoài chính nó)
    const existingTag = await Tag.findOne({ name, _id: { $ne: id } });
    if (existingTag) {
      return res.status(409).json({ message: 'Tên tag này đã tồn tại' });
    }

    tag.name = name;
    await tag.save();

    res.json({ message: 'Cập nhật tag thành công', data: tag });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa tag
exports.deleteTag = async (req, res) => {
  try {
    const { id } = req.params;

    const tag = await Tag.findByIdAndDelete(id);
    if (!tag) {
      return res.status(404).json({ message: 'Tag không tồn tại' });
    }

    res.json({ message: 'Xóa tag thành công', data: tag });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ===== PROJECT MANAGEMENT =====

// Tạo project mới
exports.createProject = async (req, res) => {
  try {
    const { title, shortDescription, longDescription, images, videoDemo, technologies, startDate, endDate, liveLink, codeLink, tags, status } = req.body;

    if (!title || !shortDescription) {
      return res.status(400).json({ message: 'Tiêu đề và mô tả ngắn không được để trống' });
    }

    const newProject = new Project({
      title,
      shortDescription,
      longDescription,
      images: images || [],
      videoDemo,
      technologies: technologies || [],
      startDate,
      endDate,
      liveLink,
      codeLink,
      tags: tags || [],
      status: status || 'In Progress'
    });

    await newProject.save();
    res.status(201).json({ message: 'Tạo project thành công', data: newProject });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Cập nhật project
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, shortDescription, longDescription, images, videoDemo, technologies, startDate, endDate, liveLink, codeLink, tags, status } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project không tồn tại' });
    }

    // Cập nhật các trường
    if (title) project.title = title;
    if (shortDescription) project.shortDescription = shortDescription;
    if (longDescription !== undefined) project.longDescription = longDescription;
    if (images) project.images = images;
    if (videoDemo !== undefined) project.videoDemo = videoDemo;
    if (technologies) project.technologies = technologies;
    if (startDate) project.startDate = startDate;
    if (endDate) project.endDate = endDate;
    if (liveLink !== undefined) project.liveLink = liveLink;
    if (codeLink !== undefined) project.codeLink = codeLink;
    if (tags) project.tags = tags;
    if (status) project.status = status;

    await project.save();
    res.json({ message: 'Cập nhật project thành công', data: project });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa project
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      return res.status(404).json({ message: 'Project không tồn tại' });
    }

    res.json({ message: 'Xóa project thành công', data: project });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
