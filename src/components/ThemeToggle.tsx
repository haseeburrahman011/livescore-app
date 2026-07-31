"use client";

import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="text-xs px-3 py-1.5 rounded-full border"
      style={{ borderColor: "var(--border-color)" }}
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}