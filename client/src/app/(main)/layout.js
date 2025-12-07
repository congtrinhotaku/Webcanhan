'use client';

import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import Image from "next/image";
import { useState } from "react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

export default function MainLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationLinks = [
    { href: "/", label: "Trang chủ" },
    { href: "/gioi-thieu", label: "Giới thiệu" },
    { href: "/projects", label: "Dự án" },
    { href: "/tool", label: "Công cụ" },
    { href: "/tai-xuong", label: "Tải xuống" },
    { href: "/bai-viet", label: "Bài viết" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 border-b border-slate-500/20 backdrop-blur-xl">
              <nav className="container mx-auto flex items-center justify-between p-4 gap-4">
                
                <div className="flex items-center gap-2">
                  {/* Mobile Menu Button */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden p-2  hover:text-indigo-500 "
                  >
                    {mobileMenuOpen ? (
                      <XMarkIcon className="w-6 h-6" />
                    ) : (
                      <Bars3Icon className="w-6 h-6" />
                    )}
                  </button>

                  {/* Logo */}
                  <div className="text-xl font-bold text-gray-900 dark:text-white flex-shrink-0">
                    <a href="/">
                      <Image
                        src="/logo.png"
                        alt="Logo"
                        width={100}
                        height={100}
                      />
                    </a>
                  </div>
                </div>

                {/* Navigation + Theme + Login */}
                <div className="flex items-center gap-6 ml-auto">
                  
                  {/* Navigation */}
                  <ul className="hidden md:flex items-center gap-6 text-sm font-medium">
                    {navigationLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          className="transition-colors hover:text-indigo-500 dark:hover:text-indigo-400"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>

                  {/* Theme switch + Login */}
                  <div className="flex items-center gap-4">
                    <ThemeSwitcher />
                    <a
                      href="/login"
                      className="rounded-md px-4 py-2 text-sm font-semibold text-white 
                                bg-gradient-to-br from-indigo-600 to-purple-600
                                transition-all hover:opacity-90 hover:shadow-lg hover:shadow-indigo-500/20"
                    >
                      Đăng nhập
                    </a>

                  </div>
                </div>
              </nav>

              {/* Mobile Menu */}
              {mobileMenuOpen && (
                <div className="md:hidden border-t border-slate-500/20 bg-white/5 dark:bg-black/20 backdrop-blur-xl">
                  <ul className="flex flex-col gap-0 text-sm font-medium p-4">
                    {navigationLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          className="block py-3 px-4 rounded-md transition-colors hover:bg-indigo-500/10 hover:text-indigo-500 dark:hover:text-indigo-400"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </header>

            {/* Content */}
            <main className="flex-grow">{children}</main>
          </div>
        );
      }
