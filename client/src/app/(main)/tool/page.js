"use client";

import Link from "next/link";
import { ClipboardDocumentCheckIcon, QrCodeIcon } from "@heroicons/react/24/outline";

const ToolCard = ({ icon: Icon, title, description, href }) => {
  return (
    <Link href={href}>
      <div className="group flex h-full transform flex-col rounded-lg border border-slate-800 bg-white/10 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500">
        <div className="mb-4">
          <Icon className="h-10 w-10 text-cyan-400 transition-colors group-hover:text-cyan-300" />
        </div>
        <h3 className="mb-2 text-xl font-bold">{title}</h3>
        <p className="text-gray-400">{description}</p>
      </div>
    </Link>
  );
};

export default function ToolsPage() {
  const tools = [
    {
      icon: ClipboardDocumentCheckIcon,
      title: "Rút gọn & Chia sẻ Bí mật",
      description:
        "Rút gọn link, tạo QR cho link đã rút gọn, đặt mật khẩu, tự động xóa, xem một lần, hoặc lưu giữ an toàn một chuỗi/file bí mật.",
      href: "/tool/shortlink",
    },
    {
      icon: QrCodeIcon,
      title: "Tạo mã QR",
      description: "Tạo mã QR nhanh chóng cho bất kỳ văn bản, URL hoặc thông tin nào bạn muốn chia sẻ một cách dễ dàng.",
      href: "/tool/qrgenerator", 
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Công cụ
        </h1>
        <p className="mt-3 text-lg text-gray-400">
          Một số công cụ hữu ích do tôi phát triển.
        </p>
      </header>

      <div className="grid  grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard
            key={tool.title}
            icon={tool.icon}
            title={tool.title}
            description={tool.description}
            href={tool.href}
          />
        ))}
      </div>
    </div>
  );
}