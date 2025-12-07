'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import API_URL from '@/config/api';
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  XMarkIcon,
  ChevronDownIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';

// Constants
const DEFAULT_FORM_DATA = {
  title: '',
  shortDescription: '',
  longDescription: '',
  technologies: '',
  status: 'In Progress',
  liveLink: '',
  codeLink: '',
  tags: [],
  images: [],
};

const STATUS_OPTIONS = [
  { value: 'In Progress', label: 'Đang thực hiện' },
  { value: 'Completed', label: 'Đã hoàn thành' },
  { value: 'On Hold', label: 'Tạm dừng' },
];

const STATUS_DISPLAY = {
  'Completed': { label: 'Hoàn thành', color: 'bg-green-600/30 text-green-300' },
  'In Progress': { label: 'Đang làm', color: 'bg-blue-600/30 text-blue-300' },
  'On Hold': { label: 'Tạm dừng', color: 'bg-yellow-600/30 text-yellow-300' },
};

// Styles constants
const GLASS_STYLE = 'bg-black/30 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl';
const GLASS_INPUT_STYLE = 'bg-black/40 border border-white/30 rounded-lg placeholder-gray-400 focus:border-blue-400/70 focus:bg-black/30 outline-none transition-all';


export default function ProjectsPage() {
  // State management
  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [token, setToken] = useState('');

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  // UI states
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [showFormTagPicker, setShowFormTagPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTags, setFilterTags] = useState([]);

  // Calculate statistics
  const stats = useMemo(() => ({
    total: projects.length,
    completed: projects.filter((p) => p.status === 'Completed').length,
    inProgress: projects.filter((p) => p.status === 'In Progress').length,
    onHold: projects.filter((p) => p.status === 'On Hold').length,
  }), [projects]);

  // Initialize token
  useEffect(() => {
    const userData = localStorage.getItem('token');
    setToken(userData);

    if (!userData) {
      setError('Vui lòng đăng nhập');
      setLoading(false);
      return;
    }

    fetchProjects();
    fetchTags();
  }, []);

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/projects`);
      if (!res.ok) throw new Error('Lỗi khi lấy dữ liệu');
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch tags
  const fetchTags = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/tags`);
      if (!res.ok) throw new Error('Lỗi khi lấy tags');
      const data = await res.json();
      setTags(data);
    } catch (err) {
      console.error(err.message);
    }
  }, []);

  // Filter projects
  const filteredProjects = useMemo(() => {
    let filtered = projects;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.shortDescription.toLowerCase().includes(query)
      );
    }

    if (filterStatus) {
      filtered = filtered.filter((p) => p.status === filterStatus);
    }

    if (filterTags.length > 0) {
      filtered = filtered.filter((p) =>
        filterTags.some((tagId) =>
          p.tags.some((t) => (typeof t === 'object' ? t._id : t) === tagId)
        )
      );
    }

    return filtered;
  }, [projects, searchQuery, filterStatus, filterTags]);

  // Handle form input
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  // Toggle tag
  const handleTagToggle = useCallback((tagId) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((id) => id !== tagId)
        : [...prev.tags, tagId],
    }));
  }, []);

  // Reset form
  const resetForm = useCallback(() => {
    setEditingId(null);
    setFormData(DEFAULT_FORM_DATA);
    setShowForm(false);
  }, []);

  // Create/Update project
  const handleProjectSubmit = useCallback(async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const techArray = formData.technologies
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t);

    const payload = { ...formData, technologies: techArray };

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API_URL}/admin/projects/${editingId}` : `${API_URL}/admin/projects`;

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi khi lưu project');

      setSuccess(editingId ? 'Cập nhật project thành công!' : 'Tạo project thành công!');
      resetForm();
      fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  }, [formData, editingId, token, resetForm, fetchProjects]);

  // Delete project
  const handleDeleteProject = useCallback(async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa project này?')) return;

    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${API_URL}/admin/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi khi xóa project');

      setSuccess('Xóa project thành công!');
      fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  }, [token, fetchProjects]);

  // Upload image
  const handleImageUpload = useCallback(async (e) => {
    const files = e.target.files;
    if (!files) return;

    setError('');

    for (let file of files) {
      try {
        const formData = new FormData();
        formData.append('image', file);

        const res = await fetch(`${API_URL}/admin/upload`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Lỗi khi upload hình ảnh');

        // Thêm hình ảnh vào form
        setFormData((prev) => ({
          ...prev,
          images: [...(prev.images || []), data.data.path],
        }));

        setSuccess('Upload hình ảnh thành công!');
      } catch (err) {
        setError(err.message);
      }
    }
  }, [token]);

  // Delete image
  const handleDeleteImage = useCallback((imageUrl) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((img) => img !== imageUrl),
    }));
  }, []);

  // Open edit form
  const openEditForm = useCallback((project) => {
    setEditingId(project._id);
    setFormData({
      title: project.title,
      shortDescription: project.shortDescription,
      longDescription: project.longDescription || '',
      technologies: project.technologies.join(', ') || '',
      status: project.status,
      liveLink: project.liveLink || '',
      codeLink: project.codeLink || '',
      tags: project.tags.map((t) => (typeof t === 'object' ? t._id : t)) || [],
      images: project.images || [],
    });
    setShowForm(true);
  }, []);

  // Open create form
  const openCreateForm = useCallback(() => {
    setEditingId(null);
    setFormData(DEFAULT_FORM_DATA);
    setShowForm(true);
  }, []);

  if (loading) return <div className="p-6">Đang tải...</div>;

  return (
    <div className="p-6 space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Tổng dự án', value: stats.total, color: 'text-blue-400' },
          { label: 'Hoàn thành', value: stats.completed, color: 'text-green-400' },
          { label: 'Tạm dừng', value: stats.onHold, color: 'text-yellow-400' },
          { label: 'Đang làm', value: stats.inProgress, color: 'text-indigo-400' },
        ].map((stat, idx) => (
          <div key={idx} className={`p-4 ${GLASS_STYLE} hover:bg-black/40 hover:border-white/30 transition-all duration-300`}>
            <p className="text-sm text-gray-300 mb-1">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Messages */}
      {error && <div className="p-4 bg-red-500/20 text-red-200 rounded-lg">{error}</div>}
      {success && <div className="p-4 bg-green-500/20 text-green-200 rounded-lg">{success}</div>}

      {/* Search and Filter */}
      <div className="space-y-4">
        <div className={`flex flex-col lg:flex-row gap-4 p-4 ${GLASS_STYLE}`}>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Tìm kiếm dự án..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full px-4 py-2 ${GLASS_INPUT_STYLE} shadow-lg`}
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`px-4 py-2 ${GLASS_INPUT_STYLE} shadow-lg`}
          >
            <option value="">Tất cả trạng thái</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <div className="relative z-50">
            <button
              onClick={() => setShowTagPicker(!showTagPicker)}
              className={`flex items-center gap-2 px-4 py-2 ${GLASS_INPUT_STYLE} hover:bg-black/30 w-full justify-center`}
            >
              <FunnelIcon className="w-5 h-5" />
              Tags {filterTags.length > 0 && `(${filterTags.length})`}
              <ChevronDownIcon className="w-4 h-4" />
            </button>

            {showTagPicker && (
              <div className={`absolute w-full min-w-[200px] top-full right-0 mt-2 w-48 ${GLASS_STYLE} shadow-2xl z-[999] p-4 space-y-2`}>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {tags.map((tag) => (
                    <label key={tag._id} className="flex items-center gap-2 cursor-pointer hover:bg-white/10 p-2 rounded transition-colors">
                      <input
                        type="checkbox"
                        checked={filterTags.includes(tag._id)}
                        onChange={(e) => {
                          setFilterTags(e.target.checked
                            ? [...filterTags, tag._id]
                            : filterTags.filter((id) => id !== tag._id)
                          );
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-200">{tag.name}</span>
                    </label>
                  ))}
                </div>
                {filterTags.length > 0 && (
                  <button
                    onClick={() => setFilterTags([])}
                    className="w-full px-2 py-1 text-xs bg-red-500/20 text-red-300 rounded hover:bg-red-500/40 transition-all duration-300"
                  >
                    Xóa filter
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition whitespace-nowrap text-center flex-items-center justify-center"
          >
            <PlusIcon className="w-5 h-5" />
            Thêm Dự án
          </button>
        </div>

        <div className="text-sm text-gray-400">Tìm thấy {filteredProjects.length} dự án</div>
      </div>

      {/* Project Form */}
      {showForm && (
        <div className={`relative z-40 p-6 ${GLASS_STYLE} hover:bg-black/40 hover:border-white/30 transition-all duration-300`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">
              {editingId ? 'Cập nhật Dự án' : 'Thêm Dự án Mới'}
            </h2>
            <button onClick={resetForm} className="text-gray-400 hover:text-white">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleProjectSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="title"
                placeholder="Tiêu đề"
                value={formData.title}
                onChange={handleInputChange}
                required
                className={`px-4 py-2 ${GLASS_INPUT_STYLE}`}
              />
              <input
                type="text"
                name="shortDescription"
                placeholder="Mô tả ngắn"
                value={formData.shortDescription}
                onChange={handleInputChange}
                required
                className={`px-4 py-2 ${GLASS_INPUT_STYLE}`}
              />
            </div>

            <textarea
              name="longDescription"
              placeholder="Mô tả dài"
              value={formData.longDescription}
              onChange={handleInputChange}
              rows="3"
              className={`w-full px-4 py-2 ${GLASS_INPUT_STYLE}`}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="technologies"
                placeholder="Công nghệ (cách nhau bằng dấu phẩy)"
                value={formData.technologies}
                onChange={handleInputChange}
                className={`px-4 py-2 ${GLASS_INPUT_STYLE}`}
              />
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className={`px-4 py-2 ${GLASS_INPUT_STYLE}`}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="url"
                name="liveLink"
                placeholder="Link Demo"
                value={formData.liveLink}
                onChange={handleInputChange}
                className={`px-4 py-2 ${GLASS_INPUT_STYLE}`}
              />
              <input
                type="url"
                name="codeLink"
                placeholder="Link Code"
                value={formData.codeLink}
                onChange={handleInputChange}
                className={`px-4 py-2 ${GLASS_INPUT_STYLE}`}
              />
            </div>

            {/* Image Upload Section */}
            <div>
              <label className="block text-sm font-medium mb-2">Hình ảnh:</label>
              <div className={`border-2 border-dashed border-white/30 rounded-lg p-4 text-center cursor-pointer hover:border-white/50 transition-colors`}>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="imageInput"
                />
                <label htmlFor="imageInput" className="cursor-pointer block">
                  <div className="text-white/70">Nhấp để chọn hình ảnh hoặc kéo thả</div>
                  <div className="text-xs text-white/50 mt-1">Tối đa 5MB mỗi file (JPEG, PNG, GIF, WebP)</div>
                </label>
              </div>

              {/* Display uploaded images */}
              {formData.images && formData.images.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={img.startsWith('http') ? img : `${API_URL.replace('/api', '')}${img}`}
                        alt={`Project ${idx + 1}`}
                        className="w-full h-32 object-cover rounded-lg border border-white/20"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteImage(img)}
                        className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <XMarkIcon className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tags đã chọn:</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.tags.map((tagId) => {
                  const tag = tags.find((t) => t._id === tagId);
                  return (
                    <div key={tagId} className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded-full text-sm">
                      {tag?.name}
                      <button
                        type="button"
                        onClick={() => handleTagToggle(tagId)}
                        className="text-white hover:text-gray-200"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="relative z-50">
                <button
                  type="button"
                  onClick={() => setShowFormTagPicker(!showFormTagPicker)}
                  className={`flex items-center gap-2 px-4 py-2 ${GLASS_INPUT_STYLE} hover:bg-black/30 w-full justify-center`}
                  
                >
                  <PlusIcon className="w-5 h-5" />
                  Thêm Tag
                  <ChevronDownIcon className="w-4 h-4" />
                </button>

                {showFormTagPicker && (
                  <div className={`absolute top-full right-0 mt-2 w-full ${GLASS_STYLE}shadow-2xl z-[1001] p-4`}
                  >
                    <div className="max-h-48 overflow-y-auto space-y-2 mb-3 text-white">
                      {tags.map((tag) => (
                        <button
                          key={tag._id}
                          type="button"
                          onClick={() => {
                            handleTagToggle(tag._id);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg transition ${
                            formData.tags.includes(tag._id)
                              ? 'bg-blue-600 text-white'
                              : 'bg-black/20 hover:bg-black/30'
                          }`}
                        >
                          {tag.name}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowFormTagPicker(false)}
                      className={`w-full px-3 py-1 text-sm ${GLASS_INPUT_STYLE} hover:bg-black/30`}
                    >
                      Đóng
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                {editingId ? 'Cập nhật' : 'Tạo'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects List */}
      <div className="space-y-4">
        {filteredProjects.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            {projects.length === 0 ? 'Chưa có dự án nào' : 'Không tìm thấy dự án phù hợp'}
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div key={project._id} className={`p-4 ${GLASS_STYLE} hover:bg-black/40 hover:border-white/30 transition-all duration-300`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{project.title}</h3>
                  <p className="text-gray-600 text-sm">{project.shortDescription}</p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => openEditForm(project)}
                    className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg transition"
                  >
                    <PencilSquareIcon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project._id)}
                    className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-2">
                {project.technologies?.map((tech, idx) => (
                  <span key={idx} className="text-xs px-2 py-1 bg-indigo-600/30 text-indigo-300 rounded">
                    {tech}
                  </span>
                ))}
              </div>

              {project.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {project.tags.map((tag, idx) => (
                    <span key={tag._id || idx} className="text-xs px-2 py-1 bg-purple-600/30 text-purple-300 rounded">
                      {tag.name}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-sm">
                <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_DISPLAY[project.status]?.color}`}>
                  {STATUS_DISPLAY[project.status]?.label}
                </span>
                <div className="text-xs text-gray-500">
                  {new Date(project.createdAt).toLocaleDateString('vi-VN')}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
