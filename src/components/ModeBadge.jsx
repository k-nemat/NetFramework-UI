import { useEffect, useState } from "react";

export default function ModeBadge({ apiBase }) {
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const r = await fetch(`${apiBase}/settings`);
      const j = await r.json();
      setMode((j?.run_mode || "mock").toLowerCase());
    } catch {
      setMode(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const h = () => load();
    window.addEventListener("settings:updated", h);
    return () => window.removeEventListener("settings:updated", h);
  }, [apiBase]);

  const label = loading ? "…" : (mode === "real" ? "REAL" : "MOCK");
  const style =
    mode === "real"
      ? "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800"
      : "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800";

  return (
    <span
      title="Execution mode"
      className={`px-2 py-0.5 rounded-full text-xs border ${style}`}
    >
      {label}
    </span>
  );
}
