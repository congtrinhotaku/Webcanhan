"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import API_URL from "@/config/api";

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState('');
  const [tagsMap, setTagsMap] = useState({});

  useEffect(() => {
    let mounted = true;

    const fetchAll = async () => {
      try {
        // Fetch tags and projects in parallel
        const [tagsRes, projectsRes] = await Promise.all([
          fetch(`${API_URL}/tags`),
          fetch(`${API_URL}/projects/search?limit=3`),
        ]);

        if (!tagsRes.ok) throw new Error('Không thể lấy tags');
        if (!projectsRes.ok) throw new Error('Không thể lấy dự án');

        const tagsData = await tagsRes.json();
        const projectsData = await projectsRes.json();

        // Build tags map (_id -> name)
        const map = {};
        if (Array.isArray(tagsData)) {
          tagsData.forEach((t) => { map[t._id] = t.name; });
        } else if (Array.isArray(tagsData.data)) {
          tagsData.data.forEach((t) => { map[t._id] = t.name; });
        }

        if (mounted) setTagsMap(map);

        const projectsArray = Array.isArray(projectsData) ? projectsData : projectsData.data || [];
        if (mounted) setProjects(projectsArray);
      } catch (err) {
        if (mounted) setProjectsError(err.message || 'Lỗi khi tải dữ liệu');
      } finally {
        if (mounted) setLoadingProjects(false);
      }
    };

    fetchAll();
    return () => { mounted = false; };
  }, []);

  return (
    <>
    {/* Hero Section */}
    <section className="relative w-full min-h-[480px] flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(120deg, #06152A 10%, #0A285A 40%, #0F4C81 70%, #3A7BFF 100%)",
        }}
      />

      <div className="container mx-auto px-6 py-16 grid md:grid-cols-2 gap-10 items-center text-white">
        
        {/* LEFT CONTENT */}
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
            Trịnh Quang Công
          </h1>

          <p className="text-xl text-cyan-300 font-semibold">
            Web Developer
          </p>

          <p className="text-gray-300">
            Next.js • React • Node.js • Express  
            <br />API • Full-stack • JavaScript Ecosystem
          </p>

          <div className="pt-4 flex gap-4">
            <a
              href="#projects"
              className="px-6 py-3 rounded-md bg-[#00E5FF] text-black font-semibold hover:bg-[#3A7BFF] transition"
            >
              Xem Dự Án
            </a>

            <a
              href="#contact"
              className="px-6 py-3 rounded-md border border-cyan-300 text-cyan-300 hover:bg-cyan-300 hover:text-black transition"
            >
              Liên Hệ
            </a>
          </div>
        </div>

        {/* RIGHT DECOR */}
        <div className="hidden md:flex relative justify-center items-center">
          
          {/* Glow */}
          <div className="absolute w-[320px] h-[320px] rounded-full blur-[90px] bg-[#00E5FF]/20"></div>

          {/* 3D neon shape */}
          <div className="relative w-[260px] h-[260px] bg-gradient-to-br from-[#00E5FF] to-[#3A7BFF] rounded-3xl rotate-12 shadow-[0_0_40px_#00E5FF] opacity-90" />

          {/* Wireframe overlay */}
          <div className="absolute inset-0 opacity-30 bg-[url('/grid.svg')] bg-cover mix-blend-overlay"></div>
        
        </div>

      </div>
    </section>
    {/* End Hero Section */}

    {/* Giới thiệu Section */}
    <section id="about" className="py-16">
      <div className="container mx-auto px-6">
        <div
          className="grid md:grid-cols-2 gap-10 items-center border border-white/20 rounded-2xl p-8 shadow-xl"
          style={{
            background: "var(--background)",
            color: "var(--foreground)",
            transition: 'background 0.3s, color 0.3s'
          }}
        >
          {/* Left: Personal Info & Contact */}
          <div className="space-y-4">
            <h2 className="text-3xl font-bold mb-2 text-cyan-500">Giới thiệu</h2>
            <div className="text-lg font-semibold ">Trịnh Quang Công</div>
            <div className="">Web Developer | TP.Đà Nẵng, Việt Nam</div>
            <div className="text-gray-600 text-base">
              Tôi là lập trình viên web với kinh nghiệm về Next.js, React, Node.js, MongoDB và nhiều công nghệ hiện đại khác. Hiện tại tôi đăng theo học tại <span className="text-red-900 font-bold"> Trường Đại Học Duy Tân </span>. Đam mê xây dựng sản phẩm sáng tạo, tối ưu trải nghiệm người dùng và hiệu suất hệ thống.
            </div>
            <div className="pt-2">
              <div className="text-sm text-cyan-400 font-medium">Liên hệ:</div>
              <div className="flex flex-col gap-1 mt-1">
                <a href="mailto:trinhcong1120@email.com" className="hover:underline text-gray-600">trinhcong1120@email.com</a>
                <a href="tel:+84123456789" className="hover:underlin text-gray-600">+84 342 613 349</a>
                <a href="https://github.com/congtrinhotaku" target="_blank" rel="noreferrer" className="hover:underline text-gray-600">https://github.com/congtrinhotaku</a>
              </div>
            </div>
          </div>
          {/* Right: Skills */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold mb-2 text-indigo-300">Kỹ năng</h3>
            <div className="flex flex-wrap gap-3">
              <span className="px-4 py-2 rounded-lg bg-cyan-700/30 text-cyan-200 font-medium">Next.js</span>
              <span className="px-4 py-2 rounded-lg bg-blue-700/30 text-blue-200 font-medium">React</span>
              <span className="px-4 py-2 rounded-lg bg-green-700/30 text-green-200 font-medium">Node.js</span>
              <span className="px-4 py-2 rounded-lg bg-yellow-700/30 text-yellow-200 font-medium">MongoDB</span>
              <span className="px-4 py-2 rounded-lg bg-purple-700/30 text-purple-200 font-medium">Express</span>
              <span className="px-4 py-2 rounded-lg bg-pink-700/30 text-pink-200 font-medium">Socket.io</span>
              <span className="px-4 py-2 rounded-lg bg-slate-700/30 text-slate-200 font-medium">REST API</span>
              <span className="px-4 py-2 rounded-lg bg-orange-700/30 text-orange-200 font-medium">JavaScript</span>
              <span className="px-4 py-2 rounded-lg bg-gray-700/30 text-gray-200 font-medium">HTML/CSS</span>
              <span className="px-4 py-2 rounded-lg bg-indigo-700/30 text-indigo-200 font-medium">C#</span>
              <span className="px-4 py-2 rounded-lg bg-emerald-700/30 text-emerald-200 font-medium">C++</span>
              <span className="px-4 py-2 rounded-lg bg-rose-700/30 text-rose-200 font-medium">Java</span>
              <span className="px-4 py-2 rounded-lg bg-amber-700/30 text-amber-200 font-medium">.NET</span>
              <span className="px-4 py-2 rounded-lg bg-teal-700/30 text-teal-200 font-medium">ASP.NET</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Projects Section */}
    <section id="projects" className="py-16">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold">Dự án</h2>
          <a
            href="/projects"
            className="text-base font-semibold text-cyan-600 hover:text-[#3A7BFF] transition"
          >
            Xem tất cả
          </a>
        </div>

        {loadingProjects ? (
          <div>Đang tải dự án...</div>
        ) : projectsError ? (
          <div className="text-red-400">{projectsError}</div>
        ) : projects.length === 0 ? (
          <div>Chưa có dự án nào.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((p) => (
                <a
                  key={p._id}
                  href={`/projects/${p._id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-4  backdrop-blur-xl border border-white/20 rounded-lg shadow-lg hover:bg-black/40 transition"
                  style={{
                    background: "var(--background)",
                    color: "var(--foreground)",
                    transition: 'background 0.3s, color 0.3s'
                  }}
                >
                  {p.images && p.images.length > 0 ? (
                    <img
                      src={p.images[0].startsWith('http') ? p.images[0] : `${API_URL.replace('/api', '')}${p.images[0]}`}
                      alt={p.title}
                      className="w-full h-48 object-cover rounded-md mb-3"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-slate-800 to-slate-700 rounded-md mb-3 flex items-center justify-center text-slate-300">No image</div>
                  )}

                  <h3 className="text-xl font-semibold mb-1">{p.title}</h3>
                  <p className="text-sm text-gray-500 mb-3">{p.shortDescription}</p>

                  <div className="flex items-center gap-2">
                    {p.tags && p.tags.slice(0,3).map((t) => {
                      const id = (typeof t === 'object') ? t._id : t;
                      const name = (typeof t === 'object') ? t.name : (tagsMap[id] || id);
                      return (
                        <span key={id} className="text-xs px-2 py-1 bg-black/40 rounded-full">
                          {name}
                        </span>
                      );
                    })}
                  </div>
                </a>
              ))}
            </div>
            {/* ...no 'Xem tất cả' button here, now moved to heading row... */}
          </>
        )}

      </div>
    </section>
    </>
  );
}
