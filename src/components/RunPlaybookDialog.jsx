import { useEffect, useMemo, useState } from "react";

export default function RunPlaybookDialog({ apiBase, open, onClose, preselectedIds=[] }) {
  const [plays, setPlays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [playbook, setPlaybook] = useState("");
  const [targets, setTargets] = useState("");
  const [extraVars, setExtraVars] = useState("");

  const canSubmit = useMemo(() => playbook && targets.trim().length > 0, [playbook, targets]);

  useEffect(() => {
    if (!open) return;
    setErr(""); setLoading(true);
    (async () => {
      try {
        const r = await fetch(`${apiBase}/playbooks`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        const list = j.playbooks || [];
        setPlays(list);
        if (!playbook && list.length) setPlaybook(list[0].id);
      } catch (e) {
        setErr(String(e.message || e));
      } finally {
        setLoading(false);
      }
    })();
  }, [open, apiBase]);

  useEffect(() => {
    if (open && preselectedIds.length) setTargets(preselectedIds.join(","));
  }, [open, preselectedIds.join(",")]);

  async function submit() {
    try {
      const body = {
        playbook,
        targets: targets.split(/[, \n]+/).filter(Boolean),
        extra_vars: extraVars ? JSON.parse(extraVars) : {}
      };
      const r = await fetch(`${apiBase}/jobs`, {
        method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.detail || `HTTP ${r.status}`);
      onClose(true);
    } catch (e) {
      alert("ارسال ناموفق: " + e.message);
    }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 grid place-items-center z-50" onClick={()=>onClose(false)}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl p-4 shadow-lg" onClick={e=>e.stopPropagation()}>
        <div className="text-lg font-semibold mb-2">اجرای پلی‌بوک</div>

        {loading && <div className="mb-3 text-sm text-slate-500">در حال دریافت لیست پلی‌بوک…</div>}
        {err && <div className="mb-3 text-sm text-rose-600">خطا در دریافت پلی‌بوک‌ها: {err}</div>}

        <div className="grid gap-3">
          <div>
            <label className="block text-sm mb-1">Playbook</label>
            <select className="border rounded-xl w-full px-3 py-2"
                    value={playbook} onChange={e=>setPlaybook(e.target.value)} disabled={plays.length===0}>
              {plays.length===0 && <option value="">— لیستی موجود نیست —</option>}
              {plays.map(p => <option key={p.id} value={p.id}>{p.id} — {p.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Targets (IDs/hostnames)</label>
            <input className="border rounded-xl w-full px-3 py-2"
                   value={targets} onChange={e=>setTargets(e.target.value)}
                   placeholder="1,2,3 یا core-sw" />
          </div>
          <div>
            <label className="block text-sm mb-1">extra_vars (JSON اختیاری)</label>
            <textarea rows={4} className="border rounded-xl w-full px-3 py-2 font-mono text-xs"
                      value={extraVars} onChange={e=>setExtraVars(e.target.value)} placeholder='{"dry_run": true}' />
          </div>
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-xl border" onClick={()=>onClose(false)}>بستن</button>
            <button className="px-4 py-2 rounded-xl border bg-slate-900 text-white disabled:opacity-50"
                    onClick={submit} disabled={!canSubmit || plays.length===0}>اجرا</button>
          </div>
        </div>
      </div>
    </div>
  );
}
