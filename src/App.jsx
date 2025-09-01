import React, { useMemo, useState, useEffect, lazy, Suspense } from "react";
import ThemeToggle from "./ui/ThemeToggle";
import { Menu, Server, Settings as IconSettings, ListChecks, Network, ScrollText } from "lucide-react";
import { getApiBase } from "./lib/config";
import Button from "./ui/Button.jsx";
import { Card, CardHeader, CardBody } from "./ui/Card.jsx";
import RunPlaybookDialog from "./components/RunPlaybookDialog.jsx";
import ModeBadge from "./components/ModeBadge.jsx";

const LogsPage = lazy(() => import("./pages/Logs.jsx"));
const SettingsPage = lazy(() => import("./pages/Settings.jsx"));
const DashboardPage = lazy(() => import("./pages/Dashboard.jsx"));
const JobsPage = lazy(() => import("./pages/Jobs.jsx"));

const API_BASE = getApiBase();

/* ---------- data hook ---------- */
function useFetch(url, deps = [], evt = null) {
  const [data, setData] = useState(null),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(null),
        [tick, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);
  useEffect(() => {
    let ok = true; setLoading(true); setError(null);
    fetch(url)
      .then(async r => { if (!r.ok) throw new Error(r.statusText); const j = await r.json(); ok && setData(j); })
      .catch(e => ok && setError(e))
      .finally(() => ok && setLoading(false));
    return () => { ok = false; };
  }, [url, tick, ...deps]); // eslint-disable-line
  useEffect(() => { if (!evt) return; const h = () => setTick(t => t + 1); window.addEventListener(evt, h); return () => window.removeEventListener(evt, h); }, [evt]);
  return { data, loading, error, refresh };
}

/* ---------- small UI bits ---------- */
const Pill = ({ children }) => <span className="px-2 py-0.5 rounded text-xs border bg-slate-100 dark:bg-slate-800 dark:border-slate-700">{children}</span>;

/* ---------- layout ---------- */
function TopBar({ onToggleSidebar }) {
  return (
    <div className="h-14 border-b bg-white/80 dark:bg-slate-900/70 backdrop-blur sticky top-0 z-40 flex items-center px-4 justify-between">
      <div className="flex items-center gap-2">
        <button className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800" onClick={onToggleSidebar}><Menu className="w-5 h-5" /></button>
        <span className="font-semibold">Net-Automation</span><Pill>Lite</Pill>
      </div>
      <div className="flex items-center gap-3">
        <ModeBadge apiBase={API_BASE}/>
        <div className="text-xs text-slate-500">API: {API_BASE}</div>
        <ThemeToggle />
      </div>
    </div>
  );
}

function Sidebar({ open, current, onNav }) {
  const items = [
    ["dashboard", Network, "داشبورد"],
    ["devices", Server, "دستگاه‌ها"],
    ["jobs", ListChecks, "جاپ‌ها/ران‌ها"],
    ["logs", ScrollText, "لاگ‌ها"],
    ["settings", IconSettings, "تنظیمات"],
  ];
  return open ? (
    <aside className="w-64 border-e bg-white dark:bg-slate-900 h-[calc(100vh-56px)] sticky top-14 p-3">
      <div className="grid gap-1">{items.map(([k, Icon, label]) => (
        <button key={k} onClick={() => onNav(k)}
          className={`flex items-center gap-2 px-3 py-2 rounded text-sm text-start ${current === k ? "bg-slate-900 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
          <Icon className="w-4 h-4" />{label}
        </button>
      ))}</div>
      <div className="mt-6 text-xs text-slate-500">UI: 0.1.0</div>
    </aside>
  ) : null;
}

/* ---------- pages ---------- */
function DevicesPage() {
  const { data, loading, error } = useFetch(`${API_BASE}/devices`, [API_BASE], "devices:refresh");
  const [q, setQ] = useState(""), [checked, setChecked] = useState({});
  const [openDlg, setOpenDlg] = useState(false);

  const rows = useMemo(() => {
    const s = (q || "").toLowerCase();
    const src = data?.devices || [];
    return q ? src.filter(d => [d.hostname, d.mgmt_ip, d.site, d.platform, d.os].some(x => (x || "").toLowerCase().includes(s))) : src;
  }, [data, q]);

  const selectedIds = Object.entries(checked).filter(([,v])=>v).map(([id])=>id);

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2">
        <div className="grow">
          <label className="block text-sm mb-1">جستجو</label>
          <input className="w-full border rounded-xl px-3 py-2 bg-white dark:bg-slate-900 dark:border-slate-700" value={q} onChange={e=>setQ(e.target.value)} placeholder="hostname / IP / site …" />
        </div>
        <button className="px-4 py-2 rounded-xl border disabled:opacity-50"
                onClick={()=>setOpenDlg(true)} disabled={selectedIds.length===0}>
          اجرای پلی‌بوک
        </button>
      </div>

      <Card><CardBody className="p-0 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
            <tr>
              <th className="p-2 w-10"></th><th className="p-2 text-start">Hostname</th><th className="p-2 text-start">IP</th>
              <th className="p-2 text-start">OS</th><th className="p-2 text-start">Platform</th><th className="p-2 text-start">Site</th><th className="p-2 text-start">Tags</th><th className="p-2 text-start">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading&&<tr><td className="p-3" colSpan={8}>در حال بارگذاری…</td></tr>}
            {error&&<tr><td className="p-3 text-red-600" colSpan={8}>{String(error)}</td></tr>}
            {!loading && !error && rows.map(d => (
              <tr key={d.id} className="border-t dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60">
                <td className="p-2"><input type="checkbox" checked={!!checked[d.id]} onChange={e=>setChecked(c=>({...c,[d.id]:e.target.checked}))}/></td>
                <td className="p-2 font-mono">{d.hostname}</td><td className="p-2 font-mono">{d.mgmt_ip}</td>
                <td className="p-2">{d.os}</td><td className="p-2">{d.platform}</td><td className="p-2">{d.site}</td>
                <td className="p-2"><div className="flex flex-wrap gap-1">{(d.tags||[]).map(t=><span key={t} className="px-2 py-0.5 rounded text-xs border bg-slate-100">{t}</span>)}</div></td>
                <td className="p-2">{d.status}</td>
              </tr>
            ))}
            {!loading && !error && rows.length===0 && <tr><td className="p-6 text-center text-slate-500" colSpan={8}>موردی یافت نشد.</td></tr>}
          </tbody>
        </table>
      </CardBody></Card>

      <RunPlaybookDialog apiBase={API_BASE} open={openDlg} onClose={(ok)=>{ setOpenDlg(false); if(ok){ window.dispatchEvent(new Event("jobs:refresh")); }}} preselectedIds={selectedIds}/>
    </div>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [page, setPage] = useState("devices"); // برای تست سریع

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <TopBar onToggleSidebar={() => setSidebarOpen(v => !v)} />
      <div className="flex">
        <Sidebar open={sidebarOpen} current={page} onNav={setPage} />
        <main className="flex-1 p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {page === "dashboard" && <Suspense fallback={<div>Loading…</div>}><DashboardPage apiBase={API_BASE} /></Suspense>}
            {page === "devices" && <DevicesPage />}
            {page === "jobs" && <Suspense fallback={<div>Loading…</div>}><JobsPage apiBase={API_BASE} /></Suspense>}
            {page === "logs" && <Suspense fallback={<div>Loading…</div>}><LogsPage apiBase={API_BASE} /></Suspense>}
            {page === "settings" && <Suspense fallback={<div>Loading…</div>}><SettingsPage /></Suspense>}
          </div>
        </main>
      </div>
    </div>
  );
}
