const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Đảm bảo thư mục tồn tại
const uploadDir = path.join(__dirname, '../public/uploads/secrets');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Tạo tên file duy nhất: timestamp-random-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const uploadSecret = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 25 // Giới hạn 25MB mỗi file
    },
    fileFilter: function (req, file, cb) {
        // Bạn có thể thêm logic để chỉ cho phép một số loại file nhất định ở đây
        // Ví dụ: if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) { ... }
        cb(null, true);
    }
});

module.exports = uploadSecret; // Sẽ được gọi với .array() trong file route
