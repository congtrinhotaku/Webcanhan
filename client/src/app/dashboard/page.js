"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    const parsedUser = userData ? JSON.parse(userData) : null;

    // Nếu không có user hoặc user không phải là admin, chuyển về trang login
    if (!parsedUser || parsedUser.role !== "admin") {
      router.replace("/login");
      return;
    }

    setUser(parsedUser);
    setLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (loading || !user) {
    // Hiển thị màn hình loading hoặc null để tránh lộ nội dung
    return <div className="flex min-h-screen items-center justify-center">Đang tải...</div>;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center ">
      <h1 className="text-4xl font-bold">Chào mừng Admin, {user.email}!</h1>
      <p className="mt-4 text-gray-200">Đây là trang Dashboard chỉ dành cho quản trị viên.</p>
      <button
        onClick={handleLogout}
        className="mt-8 rounded-md bg-red-600 py-2 px-4 font-medium text-white hover:bg-red-700"
      >
        Đăng xuất
      </button>
    </main>
  );
}