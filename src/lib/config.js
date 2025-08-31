export function getApiBase() {
  if (typeof localStorage !== "undefined") {
    const v = localStorage.getItem("api_base");
    if (v && v.trim()) return v.trim();
  }
  return import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";
}
export function setApiBase(v) {
  if (v && v.trim()) localStorage.setItem("api_base", v.trim());
  else localStorage.removeItem("api_base");
  location.reload();
}
