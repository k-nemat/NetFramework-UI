import { useState } from "react";
import { getApiBase, setApiBase } from "../lib/config";
export default function SettingsPage() {
  const [val, setVal] = useState(getApiBase());
  return (
    <div className="card">
      <div className="card-header"><h2 className="text-lg">تنظیمات</h2></div>
      <div className="card-body space-y-3">
        <div className="text-sm text-slate-500">API جاری: <code>{getApiBase()}</code></div>
        <label className="block text-sm">API Base</label>
        <input className="w-full border rounded-xl px-3 py-2 bg-white dark:bg-slate-900 dark:border-slate-700"
               value={val} onChange={e=>setVal(e.target.value)} placeholder="مثلاً http://185.250.249.201:8000" />
        <div className="flex gap-2">
          <button className="btn" onClick={()=>setApiBase(val)}>ذخیره و رفرش</button>
          <button className="btn-secondary" onClick={()=>setApiBase("")}>ریست به پیش‌فرض</button>
        </div>
      </div>
    </div>
  );
}
