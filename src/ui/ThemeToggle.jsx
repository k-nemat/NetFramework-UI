import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
const KEY="theme";
export default function ThemeToggle(){
  const [t,setT]=useState("light");
  useEffect(()=>{const s=localStorage.getItem(KEY);const prefers=matchMedia("(prefers-color-scheme: dark)").matches;
    const v=s|| (prefers?"dark":"light"); setT(v); document.documentElement.classList.toggle("dark",v==="dark");},[]);
  const toggle=()=>{const v=t==="dark"?"light":"dark"; setT(v); localStorage.setItem(KEY,v); document.documentElement.classList.toggle("dark",v==="dark");};
  return <button onClick={toggle} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Toggle theme">
    {t==="dark"?<Sun className="w-5 h-5"/>:<Moon className="w-5 h-5"/>}
  </button>;
}
