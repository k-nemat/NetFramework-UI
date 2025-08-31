import { useEffect, useMemo, useState } from "react";

function useFetch(url, deps = []) {
  const [data,setData]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(null),[tick,setTick]=useState(0);
  const refresh=()=>setTick(t=>t+1);
  useEffect(()=>{let ok=true; setLoading(true); setError(null);
    fetch(url).then(async r=>{ if(!r.ok) throw new Error(`HTTP ${r.status}`); const j=await r.json(); ok&&setData(j); })
      .catch(e=>ok&&setError(e)).finally(()=>ok&&setLoading(false));
    return ()=>ok=false;
  },[url,tick,...deps]); // eslint-disable-line
  return {data,loading,error,refresh};
}

function JobPill({status}) {
  const color = {queued:"bg-amber-100",running:"bg-sky-100",success:"bg-emerald-100",failed:"bg-rose-100"}[status] || "bg-slate-100";
  return <span className={`px-2 py-0.5 rounded-full text-xs ${color}`}>{status}</span>;
}

export default function JobsPage({ apiBase }) {
  const jobs = useFetch(`${apiBase}/jobs`, [apiBase]);
  const plays = useFetch(`${apiBase}/playbooks`, [apiBase]);

  const [open,setOpen]=useState(false);
  const [playbook,setPlaybook]=useState("");
  const [targets,setTargets]=useState("");
  const [extraVars,setExtraVars]=useState("");
  const canSubmit = useMemo(()=>playbook && (targets.trim().length>0),[playbook,targets]);

  useEffect(()=>{ if(!playbook && plays.data?.playbooks?.length) setPlaybook(plays.data.playbooks[0].id) },[plays.data,playbook]);

  async function submit(){
    try{
      const body = {
        playbook,
        targets: targets.split(/[, \n]+/).filter(Boolean),
        extra_vars: extraVars ? JSON.parse(extraVars) : {}
      };
      const r = await fetch(`${apiBase}/jobs`, {method:"POST", headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
      const j = await r.json();
      if(!r.ok) throw new Error(j?.detail || `HTTP ${r.status}`);
      setOpen(false); setTargets(""); setExtraVars("");
      jobs.refresh();
    }catch(e){ alert("ارسال ناموفق: "+e.message); }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">جاپ‌ها / اجراها</h2>
        <button className="px-4 py-2 rounded-xl border" onClick={()=>setOpen(true)}>اجرای پلی‌بوک</button>
      </div>

      <div className="border rounded-2xl overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-2 text-start">ID</th>
              <th className="p-2 text-start">Created</th>
              <th className="p-2 text-start">Status</th>
              <th className="p-2 text-start">Playbook</th>
              <th className="p-2 text-start">Targets</th>
              <th className="p-2 text-start">Summary</th>
            </tr>
          </thead>
          <tbody>
            {jobs.loading && <tr><td className="p-3" colSpan={6}>در حال بارگذاری…</td></tr>}
            {jobs.error && <tr><td className="p-3 text-rose-600" colSpan={6}>{String(jobs.error)}</td></tr>}
            {!jobs.loading && !jobs.error && (jobs.data?.jobs||[]).map(j=>(
              <tr key={j.id} className="border-t">
                <td className="p-2 font-mono">{j.id}</td>
                <td className="p-2">{new Date(j.created_at).toLocaleString()}</td>
                <td className="p-2"><JobPill status={j.status}/></td>
                <td className="p-2 font-mono">{j.playbook}</td>
                <td className="p-2">{j.target_count}</td>
                <td className="p-2 truncate max-w-[40ch]" title={j.summary}>{j.summary}</td>
              </tr>
            ))}
            {!jobs.loading && !jobs.error && (jobs.data?.jobs||[]).length===0 &&
              <tr><td className="p-3 text-slate-500" colSpan={6}>هنوز کاری ثبت نشده.</td></tr>}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center z-50" onClick={()=>setOpen(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl p-4 shadow-lg" onClick={e=>e.stopPropagation()}>
            <div className="text-lg font-semibold mb-2">اجرای پلی‌بوک</div>
            <div className="grid gap-3">
              <div>
                <label className="block text-sm mb-1">Playbook</label>
                <select className="border rounded-xl w-full px-3 py-2" value={playbook} onChange={e=>setPlaybook(e.target.value)}>
                  {(plays.data?.playbooks||[]).map(p=><option key={p.id} value={p.id}>{p.id} — {p.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1">Targets (IDs/hostnames, comma/space)</label>
                <input className="border rounded-xl w-full px-3 py-2" value={targets} onChange={e=>setTargets(e.target.value)} placeholder="1,2,3 یا core-sw" />
              </div>
              <div>
                <label className="block text-sm mb-1">extra_vars (JSON اختیاری)</label>
                <textarea rows={4} className="border rounded-xl w-full px-3 py-2 font-mono text-xs" value={extraVars} onChange={e=>setExtraVars(e.target.value)} placeholder='{"dry_run": true}' />
              </div>
              <div className="flex justify-end gap-2">
                <button className="px-4 py-2 rounded-xl border" onClick={()=>setOpen(false)}>بستن</button>
                <button className="px-4 py-2 rounded-xl border bg-slate-900 text-white disabled:opacity-50" onClick={submit} disabled={!canSubmit}>اجرا</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
