"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import API_URL from "@/config/api";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

const ProjectCard = ({ project }) => {
  const getImageUrl = (path) => {
    if (!path) return "/placeholder.jpg"; // Ảnh dự phòng
    if (path.startsWith("http")) return path;
    const baseUrl = API_URL.replace("/api", "");
    return `${baseUrl}${path}`;
  };

  return (
    <Link href={`/du-an/${project._id}`}>
      <div className="group relative block h-full transform rounded-lg border border-slate-800 bg-slate-800/50 transition-transform duration-300 hover:-translate-y-1">
        <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
          <img
            src={getImageUrl(project.images?.[0])}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="p-4">
          <h3 className="text-lg font-bold text-white">{project.title}</h3>
          <p className="mt-1 text-sm text-gray-400 line-clamp-2">
            {project.shortDescription}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(project.tags || []).slice(0, 3).map((tag) => (
              <span
                key={tag._id}
                className="rounded-full bg-cyan-900/70 px-2 py-1 text-xs font-medium text-cyan-300"
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="mt-12 flex items-center justify-center gap-2">
      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`h-10 w-10 rounded-md text-sm font-medium transition-colors ${
            currentPage === page
              ? "bg-cyan-600 text-white"
              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          {page}
        </button>
      ))}
    </nav>
  );
};

export default function AllProjectsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [allTags, setAllTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllTags, setShowAllTags] = useState(false);
  const [error, setError] = useState("");

  // Lấy state từ URL
  const searchTerm = searchParams.get("search") || "";
  const selectedTags = searchParams.getAll("tags") || [];
  const status = searchParams.get("status") || "";

  const VISIBLE_TAGS_LIMIT = 10;

  const handleFilterChange = (name, value) => {
    const params = new URLSearchParams(searchParams);
    if (name === "tags") {
      // Xử lý cho tags (có thể chọn nhiều)
      const currentTags = params.getAll("tags");
      if (currentTags.includes(value)) {
        // Nếu đã chọn thì bỏ chọn
        const newTags = currentTags.filter((tag) => tag !== value);
        params.delete("tags");
        newTags.forEach((tag) => params.append("tags", tag));
      } else {
        params.append("tags", value);
      }
    } else {
      // Xử lý cho các filter khác
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
    }
    // Reset về trang 1 khi có filter mới
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams(searchParams.toString());
      const [projectsRes, tagsRes] = await Promise.all([
        fetch(`${API_URL}/projects/search?${params.toString()}`),
        fetch(`${API_URL}/tags`),
      ]);

      if (!projectsRes.ok) throw new Error("Không thể tải danh sách dự án.");
      if (!tagsRes.ok) throw new Error("Không thể tải danh sách tags.");

      const projectsData = await projectsRes.json();
      const tagsData = await tagsRes.json();

      setProjects(projectsData.data);
      setPagination(projectsData.pagination);
      setAllTags(tagsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Tất cả dự án
        </h1>
        <p className="mt-3 text-lg text-gray-400">
          Khám phá các dự án tôi đã thực hiện.
        </p>
      </header>

      {/* Filters */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Search */}
        <div className="relative md:col-span-2">
          <input
            type="text"
            placeholder="Tìm kiếm dự án..."
            defaultValue={searchTerm}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilterChange("search", e.target.value);
              }
            }}
            className="w-full rounded-md border-slate-700 bg-slate-800 py-2 pl-10 pr-4 text-white focus:border-cyan-500 focus:ring-cyan-500"
          />
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        </div>

        {/* Status Filter */}
        <select
          value={status}
          onChange={(e) => handleFilterChange("status", e.target.value)}
          className="rounded-md border-slate-700 bg-slate-800 py-2 px-3 text-white focus:border-cyan-500 focus:ring-cyan-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="In Progress">Đang thực hiện</option>
          <option value="Completed">Đã hoàn thành</option>
          <option value="On Hold">Tạm dừng</option>
        </select>
      </div>

      {/* Tags Filter */}
      <div className="mb-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 font-semibold">Lọc theo tag:</span>
          {(showAllTags ? allTags : allTags.slice(0, VISIBLE_TAGS_LIMIT)).map((tag) => (
            <button
              key={tag._id}
              onClick={() => handleFilterChange("tags", tag._id)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                selectedTags.includes(tag._id)
                  ? "bg-cyan-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {tag.name}
            </button>
          ))}
          {allTags.length > VISIBLE_TAGS_LIMIT && (
            <button
              onClick={() => setShowAllTags(!showAllTags)}
              className="text-sm font-semibold text-cyan-500 hover:text-cyan-400"
            >
              {showAllTags ? "Ẩn bớt" : `Xem thêm ${allTags.length - VISIBLE_TAGS_LIMIT} tag`}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center">Đang tải dự án...</div>
      ) : error ? (
        <div className="text-center text-red-500">Lỗi: {error}</div>
      ) : projects.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
          {pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      ) : (
        <div className="text-center text-gray-400">
          Không tìm thấy dự án nào phù hợp.
        </div>
      )}
    </div>
  );
}