import { useEffect, useState } from "react";
import { getApiBase } from "../lib/config";
import Button from "../ui/Button.jsx";
import { Card, CardHeader, CardBody } from "../ui/Card.jsx";

const API_BASE = getApiBase();

export default function SettingsPage(){
  const [loading,setLoading] = useState(true);
  const [err,setErr] = useState("");
  const [form,setForm] = useState({
    api_base: API_BASE,
    ui_poll_seconds: 60,
    log_level: "info",
    run_mode: "mock",
  });

  async function load(){
    try{
      setLoading(true); setErr("");
      const r = await fetch(`${API_BASE}/settings`);
      if(!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      setForm(f=>({
        ...f,
        api_base: j.api_base ?? f.api_base,
        ui_poll_seconds: j.ui_poll_seconds ?? f.ui_poll_seconds,
        log_level: j.log_level ?? f.log_level,
        run_mode: j.run_mode ?? f.run_mode,
      }));
    }catch(e){ setErr(String(e.message||e)); }
    finally{ setLoading(false); }
  }

  useEffect(()=>{ load(); },[]);

  async function save(){
    try{
      setErr("");
      const r = await fetch(`${API_BASE}/settings`, {
        method:"PUT",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          api_base: form.api_base,
          ui_poll_seconds: Number(form.ui_poll_seconds||60),
          log_level: form.log_level,
          run_mode: form.run_mode,
        })
      });
      const j = await r.json();
      if(!r.ok) throw new Error(j?.detail || `HTTP ${r.status}`);
      // خبر بده به بقیه‌ی UI (TopBar برای ModeBadge)
      window.dispatchEvent(new Event("settings:updated"));
      alert("ذخیره شد ✅");
    }catch(e){ alert("خطا در ذخیره: "+e.message); }
  }

  return (
    <Card>
      <CardHeader title="تنظیمات" />
      <CardBody className="space-y-4">
        <div className="text-sm text-slate-500">API فعلی: <code>{API_BASE}</code></div>
        {err && <div className="text-rose-600 text-sm">خطا: {err}</div>}
        {loading ? <div>در حال بارگذاری…</div> : (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Execution Mode</label>
                <select
                  className="w-full border rounded-xl px-3 py-2 bg-white dark:bg-slate-900 dark:border-slate-700"
                  value={form.run_mode}
                  onChange={e=>setForm(f=>({...f, run_mode:e.target.value}))}
                >
                  <option value="mock">Mock (شبیه‌سازی)</option>
                  <option value="real">Real (اجرای واقعی)</option>
                </select>
                <p className="text-xs mt-1 text-slate-500">در حالت Real روی دستگاه‌ها اتصال واقعی برقرار می‌شود.</p>
              </div>

              <div>
                <label className="block text-sm mb-1">UI Poll Seconds</label>
                <input type="number"
                  className="w-full border rounded-xl px-3 py-2 bg-white dark:bg-slate-900 dark:border-slate-700"
                  value={form.ui_poll_seconds}
                  onChange={e=>setForm(f=>({...f, ui_poll_seconds:e.target.value}))}
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Log level</label>
                <select
                  className="w-full border rounded-xl px-3 py-2 bg-white dark:bg-slate-900 dark:border-slate-700"
                  value={form.log_level}
                  onChange={e=>setForm(f=>({...f, log_level:e.target.value}))}
                >
                  <option value="info">info</option>
                  <option value="debug">debug</option>
                  <option value="warning">warning</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={save}>ذخیره</Button>
              <Button variant="secondary" onClick={load}>بازخوانی</Button>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
