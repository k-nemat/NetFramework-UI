export default function Button({ variant="primary", size="md", className="", ...props }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition border disabled:opacity-60 disabled:pointer-events-none";
  const variants = {
    primary:"bg-slate-900 text-white border-slate-900 hover:bg-slate-800",
    secondary:"bg-white text-slate-900 border-slate-200 hover:bg-slate-50",
    outline:"bg-transparent text-slate-900 border-slate-300 hover:bg-slate-50",
  };
  const sizes = { sm:"h-8 px-3 text-sm", md:"h-10 px-4", lg:"h-12 px-5 text-base" };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}
