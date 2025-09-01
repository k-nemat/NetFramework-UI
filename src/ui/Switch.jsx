import React from "react";

export default function Switch({checked,onChange,labels=["Off","On"]}) {
  return (
    <button
      type="button"
      onClick={()=>onChange(!checked)}
      className={`relative inline-flex h-7 w-16 items-center rounded-full border transition
        ${checked ? "bg-emerald-600 border-emerald-700" : "bg-slate-300/70 dark:bg-slate-700 border-slate-400 dark:border-slate-600"}`}>
      <span className={`absolute left-1 text-[10px] text-white transition ${checked ? "opacity-0" : "opacity-100"}`}>{labels[0]}</span>
      <span className={`absolute right-1 text-[10px] text-white transition ${checked ? "opacity-100" : "opacity-0"}`}>{labels[1]}</span>
      <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition
        ${checked ? "translate-x-9" : "translate-x-1"}`} />
    </button>
  );
}
