"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import API_URL from "@/config/api";
import {
  ArrowLeftIcon,
  CodeBracketIcon,
  LinkIcon,
} from "@heroicons/react/24/outline";

// Để hiển thị mô tả chi tiết (longDescription) dưới dạng Markdown một cách đẹp mắt,
// bạn nên cài đặt thư viện `react-markdown`.
// Chạy lệnh: npm install react-markdown remark-gfm
// Sau đó bỏ comment các dòng dưới đây:
// import ReactMarkdown from 'react-markdown';
// import remarkGfm from 'remark-gfm';

export default function ProjectDetailPage() {
  const params = useParams();
  const { id } = params;

  const [project, setProject] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchProject = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/projects/${id}`);
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || "Không thể tải dữ liệu dự án.");
        }
        const data = await res.json();
        setProject(data);
        if (data.images && data.images.length > 0) {
          setSelectedImage(data.images[0]);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http")) {
      return path;
    }
    // Giả sử API_URL là http://localhost:5000/api, chúng ta cần http://localhost:5000
    const baseUrl = API_URL.replace("/api", "");
    return `${baseUrl}${path}`;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-12 text-center">
        Đang tải chi tiết dự án...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-6 py-12 text-center text-red-500">
        Lỗi: {error}
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-6 py-12 text-center">
        Không tìm thấy dự án.
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-cyan-500 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          <span>Quay lại danh sách dự án</span>
        </Link>
      </div>

        <article className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
                {/* Cột trái */}
                <div className="md:col-span-2">
                <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
                    {project.title}
                </h1>

                {/* Ảnh chính */}
                {selectedImage && (
                    <div className="mb-4">
                    <img
                        src={getImageUrl(selectedImage)}
                        alt={`Ảnh xem trước của dự án ${project.title}`}
                        className="w-full h-auto max-h-[500px] object-cover rounded-lg shadow-lg"
                    />
                    </div>
                )}

                {/* Danh sách ảnh thu nhỏ */}
                {project.images && project.images.length > 1 && (
                    <div className="flex flex-wrap gap-2">
                    {project.images.map((image, index) => (
                        <button
                        key={index}
                        onClick={() => setSelectedImage(image)}
                        className={`w-24 h-16 rounded-md overflow-hidden border-2 transition-colors ${
                            selectedImage === image
                            ? "border-cyan-500"
                            : "border-transparent hover:border-slate-500"
                        }`}
                        >
                        <img
                            src={getImageUrl(image)}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                        />
                        </button>
                    ))}
                    </div>
                )}

                <h2 className="text-3xl font-bold mt-10 mb-4 border-b border-slate-700 pb-2">Mô tả</h2>
                <div className="prose prose-invert max-w-none prose-h2:text-2xl prose-h2:font-bold prose-a:text-cyan-400 hover:prose-a:text-cyan-300">
                    {/* Để hiển thị tốt nhất, hãy dùng component ReactMarkdown */}
                    {/* <ReactMarkdown remarkPlugins={[remarkGfm]}>{project.longDescription}</ReactMarkdown> */}
                    <div dangerouslySetInnerHTML={{ __html: project.longDescription.replace(/\n/g, '<br />') }} />
                </div>
                </div>

                {/* Cột phải */}
                <div className="md:col-span-1 space-y-6">
                <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                    <p className="text-gray-300">{project.shortDescription}</p>
                </div>

                {project.technologies && project.technologies.length > 0 && (
                    <div>
                    <h3 className="text-lg font-semibold mb-3">Công nghệ</h3>
                    <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                        <span key={tech} className="rounded-full bg-slate-700 px-3 py-1 text-sm font-medium text-slate-300">
                            {tech}
                        </span>
                        ))}
                    </div>
                    </div>
                )}

                {project.tags && project.tags.length > 0 && (
                    <div>
                    <h3 className="text-lg font-semibold mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                        <Link href={`/tags/${tag._id}`} key={tag._id} className="rounded-full bg-cyan-900/70 px-3 py-1 text-sm font-medium text-cyan-300 hover:bg-cyan-800 transition-colors">
                            {tag.name}
                        </Link>
                        ))}
                    </div>
                    </div>
                )}

                <div className="flex flex-col gap-3 pt-4 border-t border-slate-700">
                    {project.liveLink && (
                    <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="w-full text-center inline-flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700">
                        <LinkIcon className="h-5 w-5" />
                        Xem Demo
                    </a>
                    )}
                    {project.codeLink && (
                    <a href={project.codeLink} target="_blank" rel="noopener noreferrer" className="w-full text-center inline-flex items-center justify-center gap-2 rounded-md bg-gray-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-600">
                        <CodeBracketIcon className="h-5 w-5" />
                        Xem Mã nguồn
                    </a>
                    )}
                </div>
                </div>
            </article>
    </div>
  );
}
