'use client';

import "../globals.css";
import { Providers } from "../providers";
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import {
  HomeIcon,
  FolderIcon,
  DocumentTextIcon,
  LinkIcon,
  QrCodeIcon,
  ArrowDownTrayIcon,
  ShieldCheckIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: HomeIcon },
  { href: '/dashboard/projects', label: 'Quản lý dự án', icon: FolderIcon },
  { href: '/dashboard/posts', label: 'Quản lý bài viết', icon: DocumentTextIcon },
  { href: '/dashboard/short-links', label: 'Quản lý link rút gọn', icon: LinkIcon },
  { href: '/dashboard/qr-codes', label: 'Quản lý QR', icon: QrCodeIcon },
  { href: '/dashboard/downloads', label: 'Quản lý tải xuống', icon: ArrowDownTrayIcon },
  { href: '/dashboard/secure-links', label: 'Quản lý liên kết bảo mật', icon: ShieldCheckIcon },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isProfileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    const parsedUser = userData ? JSON.parse(userData) : null;

    if (!parsedUser || parsedUser.role !== "admin") {
      router.replace("/login");
      return;
    }

    setUser(parsedUser);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const getAvatarInitial = (role) => (role === 'admin' ? 'A' : 'U');

  if (!user) return null; // hoặc loading spinner

  return (

            <div className="flex min-h-screen">

                {/* Sidebar */}
                <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col overflow-y-auto border-r px-5 py-8 dark:border-gray-700">

                {/* Logo */}
                <Link href="/">
                    <Image src="/logo.png" alt="Logo" width={160} height={40} className="h-12 w-auto" />
                </Link>

                {/* Nav + Footer */}
                <div className="mt-6 flex flex-1 flex-col justify-between">

                    {/* Nav items */}
                    <nav className="-mx-3 space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={`flex items-center rounded-lg px-3 py-2 transition duration-300 
                            hover:bg-gray-100 hover:text-gray-700 
                            dark:hover:bg-blue-200 dark:hover:text-dark
                            ${isActive ? 'btn-background' : ''}`}
                        >
                            <item.icon className="h-5 w-5" />
                            <span className="mx-2 text-sm font-medium">{item.label}</span>
                        </Link>
                        );
                    })}
                    </nav>

                    {/* Footer: Theme + User */}
                    <div className="flex flex-col gap-6">

                    {/* Theme switcher */}
                    <ThemeSwitcher />

                    {/* User dropdown */}
                    <div className="relative">
                        <button
                        onClick={() => setProfileOpen(!isProfileOpen)}
                        className="flex w-full items-center justify-between rounded-lg border p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                        >
                        <div className="flex items-center gap-x-2">
                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 font-bold dark:bg-gray-700">
                            {getAvatarInitial(user.role)}
                            </div>
                            <div>
                            <p className="text-sm font-medium">{user.username}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{user.role}</p>
                            </div>
                        </div>
                        <ChevronDownIcon className={`h-5 w-5 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isProfileOpen && (
                        <div className="absolute bottom-full mb-2 w-full rounded-lg  bg-white/40 backdrop-blur-xl  dark:bg-black/30 backdrop-blur-xl  shadow-lg ring-1 ring-black ring-opacity-5">
                            <div className="p-4">
                            <p className="text-sm font-medium">{user.username}</p>
                            <p className="text-sm truncate">{user.email}</p>
                            </div>
                            <div className="border-t dark:border-gray-700"></div>
                            <div className="p-1">
                            <Link
                                href="/dashboard/settings"
                                className="flex items-center gap-x-2 rounded-md px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                                <Cog6ToothIcon className="h-5 w-5" />
                                Cài đặt
                            </Link>

                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-x-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                                <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                                Đăng xuất
                            </button>
                            </div>
                        </div>
                        )}
                    </div>
                    </div>

                </div>
                </aside>

                {/* Main Content (bù lại sidebar fixed) */}
                <main className="flex-grow p-4 sm:p-6 lg:p-8 ml-64">
                {children}
                </main>

            </div>


        
  );
}
