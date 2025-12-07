var express = require('express');
var router = express.Router();

const adminController = require('../controller/adminController');
const upload = require('../middlewares/upload');

// ===== IMAGE UPLOAD ROUTES =====

// POST /admin/upload - Upload hình ảnh
router.post('/upload', upload.single('image'), adminController.uploadProjectImage);

// DELETE /admin/upload - Xóa hình ảnh
router.delete('/upload', adminController.deleteProjectImage);

// ===== TAG ROUTES =====

// POST /admin/tags - Tạo tag mới
router.post('/tags', adminController.createTag);

// PUT /admin/tags/:id - Cập nhật tag
router.put('/tags/:id', adminController.updateTag);

// DELETE /admin/tags/:id - Xóa tag
router.delete('/tags/:id', adminController.deleteTag);

// ===== PROJECT ROUTES =====

// POST /admin/projects - Tạo project mới
router.post('/projects', adminController.createProject);

// PUT /admin/projects/:id - Cập nhật project
router.put('/projects/:id', adminController.updateProject);

// DELETE /admin/projects/:id - Xóa project
router.delete('/projects/:id', adminController.deleteProject);


module.exports = router;
