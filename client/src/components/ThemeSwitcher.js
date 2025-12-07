"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";

export const ThemeSwitcher = () => {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-lg bg-gray-200 dark:bg-gray-600" />
    );
  }

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <button
      aria-label="Toggle Dark Mode"
      type="button"
      onClick={toggleTheme}
      className={
        theme === "dark"
          ? "flex h-9 w-9 items-center justify-center rounded-lg " +
            "bg-gradient-to-br from-[#1a1f3a] to-[#3b2f80] " +
            "hover:opacity-90 hover:shadow-lg hover:shadow-indigo-500/20 " +
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 transition-all"
          : "flex h-9 w-9 items-center justify-center rounded-lg " +
            "bg-gradient-to-br from-white to-[#d5dae4] " +
            "hover:opacity-90 hover:shadow-md hover:shadow-slate-300/30 " +
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 transition-all"
      }
    >
      {theme === "dark" ? (
        // Sun Icon
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-orange-300">
          <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.106a.75.75 0 011.06.044l1.5 1.5a.75.75 0 01-1.06 1.06l-1.5-1.5a.75.75 0 01.044-1.06zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.849 17.849a.75.75 0 01-1.06-1.06l1.5-1.5a.75.75 0 011.06 1.06l-1.5 1.5zM12 21.75a.75.75 0 01-.75-.75v-2.25a.75.75 0 011.5 0V21a.75.75 0 01-.75.75zM5.106 18.894a.75.75 0 01-.044-1.06l1.5-1.5a.75.75 0 111.06 1.06l-1.5 1.5a.75.75 0 01-1.06-.044zM4.5 12a.75.75 0 01.75-.75h2.25a.75.75 0 010 1.5H5.25a.75.75 0 01-.75-.75zM6.106 5.106a.75.75 0 011.06 1.06l-1.5 1.5a.75.75 0 01-1.06-1.06l1.5-1.5z" />
        </svg>
      ) : (
        // Moon Icon
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-slate-800">
          <path fillRule="evenodd" d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 004.472-.69a.75.75 0 01.82.162l.805.806a.75.75 0 01-.042 1.063.75.75 0 01-1.06.042l-.806-.805a11.25 11.25 0 01-7.932 3.414A11.25 11.25 0 013.296 6.296a11.25 11.25 0 013.414-7.932l.805-.806a.75.75 0 011.063-.042.75.75 0 01.042 1.06l-.806.805z" clipRule="evenodd" />
        </svg>
      )}
    </button>
  );
};
