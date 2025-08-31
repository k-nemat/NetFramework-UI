export function Card({ className="", children }) {
  return <div className={`bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl shadow-lg ${className}`}>{children}</div>;
}
export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="px-4 py-3 border-b dark:border-slate-800 flex items-center justify-between">
      <div>
        <div className="font-semibold">{title}</div>
        {subtitle && <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}
export function CardBody({ className="", children }) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}
