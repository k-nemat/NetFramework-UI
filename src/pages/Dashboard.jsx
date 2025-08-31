import { useEffect, useState } from "react";

export default function DashboardPage({ apiBase }) {
  const [m,setM]=useState(null),[loading,setLoading]=useState(true),[err,setErr]=useState(null);
  async function load(){
    try{ setLoading(true); setErr(null);
      const r=await fetch(`${apiBase}/metrics`); if(!r.ok) throw new Error(`HTTP ${r.status}`);
      const j=await r.json(); setM(j);
    }catch(e){ setErr(e.message) }finally{ setLoading(false) }
  }
  useEffect(()=>{ load(); },[apiBase]);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Metric label="devices_total" value={m?.devices_total} loading={loading} />
      <Metric label="jobs_running" value={m?.jobs_running} loading={loading} />
      <Metric label="errors_24h" value={m?.errors_24h} loading={loading} />
      {err && <div className="md:col-span-3 text-rose-600">Error: {err}</div>}
    </div>
  );
}

function Metric({label,value,loading}) {
  return (
    <div className="border rounded-2xl p-4">
      <div className="text-sm text-slate-600">{label}</div>
      <div className="text-3xl font-bold tabular-nums">{loading ? "…" : (value ?? "—")}</div>
    </div>
  );
}
