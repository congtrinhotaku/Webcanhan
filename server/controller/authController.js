const User = require('../models/users'); 
const jwt = require('jsonwebtoken');


exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Sai email hoặc mật khẩu" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: "Sai email hoặc mật khẩu" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "1d"
    });

    // Chỉ gửi lại những thông tin cần thiết của user, không gửi lại password
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    res.json({ message: "Đăng nhập thành công", token, user: userResponse });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};