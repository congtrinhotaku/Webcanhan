"use client";

import { useState, useCallback, useMemo } from "react";
import QRCode from "qrcode";
import { useDropzone } from "react-dropzone";
import {
  ClipboardDocumentIcon,
  CheckCircleIcon,
  DocumentIcon,
  XCircleIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";

export default function ShortLinkPage() {
  const [formData, setFormData] = useState({
    title: "",
    type: "text",
    link: "",
    content: "",
    password: "",
    expireAt: "",
    maxViews: "",
  });

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setQrCodeDataUrl(null); // Reset QR code khi submit mới

    // Chuẩn bị dữ liệu gửi đi, loại bỏ các trường rỗng không cần thiết
    const submissionData = new FormData();
    Object.keys(formData).forEach(key => {
      const value = formData[key];
      // Chỉ thêm các trường có giá trị
      if (value) {
        if (key === 'expireAt') {
          // Chuyển ngày giờ sang chuẩn ISO UTC để server xử lý chính xác
          submissionData.append(key, new Date(value).toISOString());
        } else {
          submissionData.append(key, value);
        }
      }
    });

    if (formData.type === 'file' && files.length > 0) {
      files.forEach(file => {
        submissionData.append('secretFiles', file);
      });
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/shortlinks`, {
        method: "POST",
        body: submissionData, // Gửi FormData, không cần set Content-Type
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Đã có lỗi xảy ra.");
      }

      setResult(data.data);

      // Tạo mã QR sau khi có kết quả
      const url = `${process.env.NEXT_PUBLIC_URL}/s/${data.data.shortCode}`;
      QRCode.toDataURL(url, {
        width: 256,
        margin: 2,
        color: {
          dark: "#e2e8f0", // slate-200
          light: "#00000000" // transparent
        }
      })
        .then(url => {
          setQrCodeDataUrl(url);
        })
        .catch(err => {
          console.error("Lỗi tạo mã QR:", err);
        });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    const urlToCopy = `${process.env.NEXT_PUBLIC_URL}/s/${result.shortCode}`;
    if (result?.shortCode) {
      navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const onDrop = useCallback((acceptedFiles) => {
    setFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);
  }, []);

  const removeFile = (fileToRemove) => {
    setFiles((prevFiles) => prevFiles.filter(file => file !== fileToRemove));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: formData.type !== 'file',
  });

  const filePreviews = useMemo(() => files.map((file, index) => (
    <div key={index} className="relative flex items-center space-x-3 rounded-md border border-slate-700 bg-white/5 p-2">
      <DocumentIcon className="h-8 w-8 flex-shrink-0 text-slate-400" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <p className="truncate text-xs text-slate-500">{(file.size / 1024).toFixed(2)} KB</p>
      </div>
      <button
        type="button"
        onClick={() => removeFile(file)}
        className="absolute -right-2 -top-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
      >
        <XCircleIcon className="h-5 w-5" />
      </button>
    </div>
  )), [files]);

  const dropzoneClasses = useMemo(() => {
    let base = "flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-600 p-10 text-center transition-colors duration-200";
    if (formData.type !== 'file') {
      return `${base} cursor-not-allowed bg-slate-800/50 text-slate-500`;
    }
    if (isDragActive) {
      return `${base} cursor-copy border-cyan-500 bg-cyan-500/10`;
    }
    return `${base} cursor-pointer hover:border-slate-500 hover:bg-white/5`;
  }, [isDragActive, formData.type]);


  const inputClass = "w-full rounded-md border border-slate-700 bg-white/10 px-3 py-2 placeholder-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500";
  const labelClass = "mb-2 block text-sm font-medium";

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Rút gọn & Chia sẻ Bí mật
        </h1>
        <p className="mt-3 text-lg text-slate-400">
          Tạo link ngắn, văn bản hoặc chia sẻ file một cách an toàn.
        </p>
      </header>

      <div className="rounded-lg border border-slate-800 bg-white/10 p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className={labelClass}>Tiêu đề *</label>
            <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className={inputClass} placeholder="Ví dụ: Mật khẩu Wifi nhà tôi" autoComplete="off" />
          </div>

          <div>
            <label className={labelClass}>Loại *</label>
            <div className="flex space-x-4">
              {["text", "link", "file"].map((type) => ( // "text" is the selected value
                <label key={type} className="flex items-center space-x-2">
                  <input type="radio" name="type" value={type} checked={formData.type === type} onChange={handleChange} className="h-4 w-4 border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-600" />
                  <span>{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                </label>
              ))}
            </div>
          </div>

          {formData.type === "link" && (
            <div>
              <label htmlFor="link" className={labelClass}>URL Gốc *</label>
              <input type="url" name="link" id="link" value={formData.link} onChange={handleChange} className={inputClass} placeholder="https://example.com/long-url-to-shorten" required autoComplete="off" />
            </div>
          )}

          {formData.type === "file" && (
            <div>
              <label className={labelClass}>Tải lên File *</label>
              <div {...getRootProps({ className: dropzoneClasses })}>
                <input {...getInputProps()} />
                {isDragActive ? (
                  <p>Thả file vào đây...</p>
                ) : (
                  <p>Kéo thả file vào đây, hoặc click để chọn file</p>
                )}
              </div>
              {files.length > 0 && <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">{filePreviews}</div>}
            </div>
          )}

          <div>
            <label htmlFor="content" className={labelClass}>Nội dung *</label>
            <textarea name="content" id="content" rows="4" value={formData.content} onChange={handleChange} className={inputClass} placeholder={formData.type === 'text' ? "Nhập nội dung bí mật của bạn ở đây..." : "Mô tả ngắn về link/file..."} autoComplete="off"></textarea>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className={labelClass}>Mật khẩu (Tùy chọn)</label>
              <input type="password" name="password" id="password" value={formData.password} onChange={handleChange} className={inputClass} placeholder="Để trống nếu không cần" autoComplete="new-password" />
            </div>
            <div>
              <label htmlFor="maxViews" className={labelClass}>Giới hạn lượt xem (Tùy chọn)</label>
              <input type="number" name="maxViews" id="maxViews" min="1" value={formData.maxViews} onChange={handleChange} className={inputClass} placeholder="Ví dụ: 1 (Xem một lần)" />
            </div>
          </div>

          <div>
            <label htmlFor="expireAt" className={labelClass}>Tự hủy sau (Tùy chọn)</label>
            <input type="datetime-local" name="expireAt" id="expireAt" value={formData.expireAt} onChange={handleChange} className={inputClass} />
          </div>

          <div>
            <button type="submit" disabled={loading} className="w-full rounded-md bg-cyan-600 px-4 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:bg-slate-600">
              {loading ? "Đang xử lý..." : "Tạo Link"}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-6 rounded-md bg-red-500/20 p-4 text-center text-red-300">
            <p>{error}</p>
          </div>
        )}

        {result && (
          <div className="mt-8 rounded-lg border border-green-500/30 bg-white/10 p-6 text-center">
            <h3 className="text-lg font-semibold text-green-400">Tạo thành công!</h3>
            <p className="mt-2">Link của bạn đã sẵn sàng:</p>
            <div className="mt-4 flex items-center justify-center">
              <div className="flex w-full max-w-md items-stretch rounded-md border border-slate-600 bg-white/10">
                <input
                  type="text"
                  readOnly
                  value={`${process.env.NEXT_PUBLIC_URL}/s/${result.shortCode}`}
                  className="flex-grow bg-transparent px-4 py-2 text-cyan-400 focus:outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="flex items-center rounded-r-md bg-white/10 px-4 py-2 transition-colors hover:bg-white/20"
                >
                  {copied ? (
                    <CheckCircleIcon className="h-5 w-5 text-green-400" />
                  ) : (
                    <ClipboardDocumentIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {qrCodeDataUrl && (
              <div className="mt-6 flex flex-col items-center gap-4">
                <img 
                  src={qrCodeDataUrl} 
                  alt={`QR Code for ${result.shortCode}`} 
                  className="rounded-lg border border-slate-600 bg-slate-900 p-2"
                />
                <a
                  href={qrCodeDataUrl}
                  download={`qr-code-${result.shortCode}.png`}
                  className="inline-flex items-center gap-2 rounded-md bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-600"
                >
                  <ArrowDownTrayIcon className="h-5 w-5" />
                  Tải xuống QR
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
