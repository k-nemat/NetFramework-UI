import React, { useEffect, useState } from "react";

export function toast({ title, description, variant="default", duration=4000 }) {
  const ev = new CustomEvent("toast:show", { detail: { title, description, variant, duration } });
  window.dispatchEvent(ev);
}

export default function Toaster() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    const onShow = (e) => {
      const id = Math.random().toString(36).slice(2);
      const t = { id, ...e.detail };
      setToasts((list) => [...list, t]);
      setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), e.detail.duration || 4000);
    };
    window.addEventListener("toast:show", onShow);
    return () => window.removeEventListener("toast:show", onShow);
  }, []);
  const styleBy = (v) => ({
    default: "border-slate-200 bg-white",
    success: "border-emerald-200 bg-emerald-50",
    error: "border-red-200 bg-red-50",
  }[v] || "border-slate-200 bg-white");

  return (
    <div className="fixed left-4 right-4 md:left-auto md:right-4 bottom-4 z-[9999] space-y-2">
      {toasts.map(t => (
        <div key={t.id} className={`border rounded-xl shadow bg-white/90 backdrop-blur p-3 ${styleBy(t.variant)}`}>
          <div className="font-medium">{t.title}</div>
          {t.description && <div className="text-sm text-slate-700 mt-0.5">{t.description}</div>}
        </div>
      ))}
    </div>
  );
}
