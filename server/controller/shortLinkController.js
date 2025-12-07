const ShortLink = require("../models/shortlink");
const bcrypt = require("bcrypt");
const { nanoid } = require("nanoid");

exports.createShortLink = async (req, res) => {
    try {
        const { title, link, content, password, expireAt, maxViews, type } = req.body;

        if (!type) {
            return res.status(400).json({ message: 'Vui lòng cung cấp type.' });
        }
        if (type === 'link' && !link) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đủ link và type.' });
        }
        if (type === 'text' && !content) {
            return res.status(400).json({ message: 'Vui lòng cung cấp nội dung cho loại text.' });
        }
        if (type === 'file' && !link) {
            return res.status(400).json({ message: 'Vui lòng tải lên ít nhất một file cho loại file.' });
        }

        // 1. Generate a unique shortCode
        let shortCode;
        while (true) {
            shortCode = nanoid(8);
            const existing = await ShortLink.findOne({ shortCode }).lean();
            if (!existing) break;
        }

        let hashedPassword = null;
        if (password) {
            hashedPassword = await bcrypt.hash(password, 10);
        }

        // 3. Prepare links array based on type
        let linksToSave = [];
        if (type === "link" && link) {
            linksToSave = [link];
        } else if (type === "file" && req.files && req.files.length > 0) {
            linksToSave = req.files.map(f => `/uploads/secrets/${f.filename}`);
        }

        // 4. Create new ShortLink object
        const newShortLink = new ShortLink({
            title,
            link: linksToSave,
            shortCode,
            content,
            password: hashedPassword,
            expireAt: expireAt || undefined,
            maxViews: maxViews > 0 ? Number(maxViews) : undefined,
            type,
        });

        // 5. Save to database
        await newShortLink.save();

        res.status(201).json({
            message: "Tạo link thành công!",
            data: newShortLink.toObject()
        });

    } catch (err) {
        console.error("Error creating short link:", err);
        res.status(500).json({ message: "Lỗi Server", error: err.message });
    }
};


/**
 * @route   POST /api/s
 * @desc    Lấy thông tin short link bằng shortCode trong body
 * @access  Public
 */
exports.getShortLinkByCode = async (req, res) => {
     try {
        const { shortCode, password: providedPassword } = req.body;

        if (!shortCode) {
            return res.status(400).json({ message: "Vui lòng cung cấp shortCode." });
        }

        const link = await ShortLink.findOne({ shortCode });

        if (!link) {
            return res.status(404).json({ message: "Link không tồn tại hoặc đã bị vô hiệu hóa." });
        }

        // 1. Kiểm tra ngày hết hạn
        if (link.expireAt && link.expireAt < new Date()) {
            link.status = "expired";
            await link.save();
            return res.status(410).json({ message: "Link đã hết hạn." });
        }

        // 2. Kiểm tra vượt maxViews (trước khi tăng view)
        if (link.maxViews && link.views >= link.maxViews) {
            link.status = "expired";
            await link.save();
            return res.status(410).json({ message: "Link đã đạt giới hạn lượt xem." });
        }

        // Kiểm tra status lần cuối trước khi xử lý mật khẩu
        if (link.status !== "active") {
            return res.status(410).json({ message: "Link không tồn tại hoặc đã bị vô hiệu hóa." });
        }

        // 3. Kiểm tra mật khẩu
        if (link.password) {
            if (!providedPassword) {
                return res.status(401).json({ message: "Link này yêu cầu mật khẩu." });
            }

            const isMatch = await bcrypt.compare(providedPassword, link.password);
            if (!isMatch) {
                return res.status(401).json({ message: "Mật khẩu không đúng." });
            }
        }

        // 4. Hợp lệ → tăng views và kiểm tra lại maxViews
        link.views += 1;
        if (link.maxViews && link.views >= link.maxViews) {
            // Đánh dấu hết hạn ngay sau lần xem cuối cùng
            link.status = "expired";
        }
        await link.save();

        // 5. Chuẩn bị dữ liệu trả về
        const response = link.toObject();
        delete response.password;

        return res.json({
            message: "Truy cập link thành công!",
            data: response
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Lỗi Server", error: err.message });
    }
};
