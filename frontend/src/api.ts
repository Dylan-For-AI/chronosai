export const API: string = (import.meta as any).env?.VITE_API_URL || "http://localhost:8000/api";

export async function apiGet(path: string) {
  const res = await fetch(`${API}${path}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).detail || `GET ${path} failed (${res.status})`);
  return data;
}

export async function apiPost(path: string, body: any) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).detail || `POST ${path} failed (${res.status})`);
  return data;
}