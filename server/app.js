const express = require("express");
const path = require("path");
const logger = require("morgan");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const createError = require('http-errors');
const cors = require('cors');
const connectDB = require("./config/database");


const indexRouter = require("./routes/index"); 
const adminRouter = require("./routes/admin");

const {authenticate, authorizeRole} = require("./middlewares/auth");

dotenv.config();

// Kết nối tới cơ sở dữ liệu
connectDB();

const app = express();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Cấu hình CORS
// Cho phép tất cả các origin (dùng trong môi trường dev)
app.use(cors());

// Hoặc cấu hình chặt chẽ hơn, chỉ cho phép client Next.js (khuyến khích)
// app.use(cors({
//   origin: 'http://localhost:3000' // Thay 3000 bằng cổng của client Next.js nếu khác
// }));

// Middleware
app.use(logger("dev"));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
// Phục vụ file upload
app.use('/uploads', express.static(path.join(__dirname, "public/uploads")));

// Routes API
app.use("/api", indexRouter);
app.use("/api/admin", authenticate, authorizeRole("admin"), adminRouter);


// 404 handler
app.use(function (req, res, next) {
    next(createError(404, "Trang không tồn tại"));
});

// error handler
app.use(function (err, req, res, next) {
    res.status(err.status || 500);
    res.render("error", { message: err.message, error: err });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server chạy tại http://localhost:${PORT}`);
});

module.exports = app;