"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DocumentIcon,
  PhotoIcon,
  VideoCameraIcon,
  ArrowTopRightOnSquareIcon,
  LockClosedIcon,
  ExclamationTriangleIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";

// --- Sub-components for better structure ---

const LoadingSpinner = () => <div className="text-center">Đang tải...</div>;

const ErrorDisplay = ({ message }) => (
  <div className="flex flex-col items-center justify-center text-center">
    <ExclamationTriangleIcon className="h-12 w-12 text-red-400" />
    <p className="mt-4 text-lg text-red-300">{message}</p>
  </div>
);

const PasswordForm = ({ onSubmit, loading, error }) => (
  <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-4 text-center">
    <LockClosedIcon className="mx-auto h-12 w-12 text-yellow-400" />
    <h2 className="text-xl font-semibold">Yêu cầu mật khẩu</h2>
    <p className="text-slate-400">Nội dung này được bảo vệ. Vui lòng nhập mật khẩu để tiếp tục.</p>
    {error && <p className="text-sm text-red-300">{error}</p>}
    <input
      type="password"
      name="password"
      className="w-full rounded-md border border-slate-700 bg-white/10 px-3 py-2 placeholder-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
      placeholder="Nhập mật khẩu..."
      required
      autoFocus
    />
    <button type="submit" disabled={loading} className="w-full rounded-md bg-cyan-600 px-4 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-cyan-500 disabled:cursor-not-allowed disabled:bg-slate-600">
      {loading ? "Đang kiểm tra..." : "Mở khóa"}
    </button>
  </form>
);

const getFileIcon = (filename) => {
  const extension = filename.split(".").pop().toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension)) {
    return <PhotoIcon className="h-12 w-12 text-slate-400" />;
  }
  if (["mp4", "webm", "ogg"].includes(extension)) {
    return <VideoCameraIcon className="h-12 w-12 text-slate-400" />;
  }
  return <DocumentIcon className="h-12 w-12 text-slate-400" />;
};

const renderFilePreview = (fileUrl, apiBaseUrl) => {
  const fullUrl = `${apiBaseUrl}${fileUrl}`;
  const extension = fileUrl.split(".").pop().toLowerCase();

  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension)) {
    return <img src={fullUrl} alt={fileUrl} className="max-h-[70vh] max-w-full rounded-lg object-contain" />;
  }
  if (["mp4", "webm", "ogg"].includes(extension)) {
    return <video src={fullUrl} controls className="max-h-[70vh] max-w-full rounded-lg" />;
  }
  return null;
};

const ContentView = ({ data }) => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL.replace("/api", "");

  switch (data.type) {
    case "text":
      return (
        <div className="text-left">
          <h2 className="mb-4 text-center text-2xl font-bold">{data.title}</h2>
          <textarea
            readOnly
            value={data.content}
            className="w-full rounded-md border border-slate-700 bg-white/5 p-4 font-mono text-slate-300"
            rows={15}
          />
        </div>
      );
    case "link":
      return (
        <div className="text-center">
          <h2 className="mb-4 text-2xl font-bold">{data.title}</h2>
          <p className="mb-6 text-slate-400">{data.content}</p>
          <a href={data.link[0]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-cyan-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-cyan-500">
            Truy cập Link <ArrowTopRightOnSquareIcon className="h-5 w-5" />
          </a>
        </div>
      );
    case "file":
      return (
        <div className="text-center">
          <h2 className="mb-4 text-2xl font-bold">{data.title}</h2>
          <p className="mb-6 text-slate-400">{data.content}</p>
          <div className="space-y-6">
            {data.link.map((fileUrl, index) => {
              const fullUrl = `${API_BASE_URL}${fileUrl}`;
              const filename = fileUrl.split("/").pop();
              return (
                <div key={index} className="rounded-lg border border-slate-800 bg-white/5 p-4 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      {getFileIcon(filename)}
                      <span className="truncate font-medium">{filename}</span>
                    </div>
                    <a href={fullUrl} download className="inline-flex flex-shrink-0 items-center gap-2 rounded-md bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-600">
                      <ArrowDownTrayIcon className="h-5 w-5" /> Tải xuống
                    </a>
                  </div>
                  <div className="mt-4 flex justify-center">{renderFilePreview(fileUrl, API_BASE_URL)}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    default:
      return <p>Loại nội dung không được hỗ trợ.</p>;
  }
};

export default function ShortLinkViewPage() {
  const params = useParams();
  const router = useRouter();
  const { code: shortCode } = params; // Lấy 'code' từ URL và đổi tên thành 'shortCode'

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requiresPassword, setRequiresPassword] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchShortLink = useCallback(async (currentPassword = null) => {
    setLoading(true);
    setError(null);

    try {
      const body = { shortCode };
      if (currentPassword) {
        body.password = currentPassword;
      }

      const response = await fetch(`${API_URL}/s`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          setRequiresPassword(true);
          setError(result.message || "Yêu cầu mật khẩu.");
        } else {
          throw new Error(result.message || "Lỗi không xác định.");
        }
      } else {
        setData(result.data);
        setRequiresPassword(false);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [shortCode, API_URL]);

  useEffect(() => {
    if (shortCode) {
      fetchShortLink(null);
    }
  }, [shortCode]);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const submittedPassword = e.target.elements.password.value;
    if (submittedPassword) {
      fetchShortLink(submittedPassword);
    } else {
      setError("Vui lòng nhập mật khẩu.");
    }
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="min-h-[400px] rounded-lg border border-slate-800 bg-white/10 p-6 sm:p-8">
        {loading && <LoadingSpinner />}

        {!loading && error && !requiresPassword && <ErrorDisplay message={error} />}

        {!loading && requiresPassword && <PasswordForm onSubmit={handlePasswordSubmit} loading={loading} error={error} />}

        {!loading && data && !requiresPassword && <ContentView data={data} />}
      </div>
    </div>
  );
}