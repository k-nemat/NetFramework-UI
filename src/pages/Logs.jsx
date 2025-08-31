import { useEffect, useState } from "react";
export default function LogsPage({ apiBase }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  async function load() {
    try {
      setLoading(true); setErr(null);
      const r = await fetch(`${apiBase}/logs?limit=200`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      setRows(j?.logs || []);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [apiBase]);

  return (
    <div className="card">
      <div className="card-header flex justify-between items-center">
        <h2 className="text-lg">لاگ‌ها</h2>
        <button className="btn" onClick={load}>بروزرسانی</button>
      </div>
      <div className="card-body p-0 overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800">
            <tr><th className="p-3 text-start">Time (UTC)</th><th className="p-3 text-start">Level</th><th className="p-3 text-start">Message</th></tr>
          </thead>
          <tbody>
            {loading && <tr><td className="p-3" colSpan={3}>در حال بارگذاری…</td></tr>}
            {err && <tr><td className="p-3 text-rose-500" colSpan={3}>{err}</td></tr>}
            {!loading && !err && rows.map((l,i)=>(
              <tr key={i} className="border-t dark:border-slate-800">
                <td className="p-3 font-mono text-xs">{l.ts}</td>
                <td className="p-3">{l.level}</td>
                <td className="p-3">{l.msg}</td>
              </tr>
            ))}
            {!loading && !err && rows.length===0 && <tr><td className="p-3" colSpan={3}>لاگی وجود ندارد.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
