import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle({ className = "" }) {
  const [isDark, setIsDark] = useState(false);

  // initial sync with localStorage + system
  useEffect(() => {
    const root = document.documentElement;
    const t = localStorage.getItem("theme");
    const wantDark = t === "dark" || (!t && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", wantDark);
    setIsDark(root.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const nowDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nowDark);
    localStorage.setItem("theme", nowDark ? "dark" : "light");
    setIsDark(nowDark);
  };

  return (
    <button
      onClick={toggle}
      className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${className}`}
      title="Toggle theme"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
