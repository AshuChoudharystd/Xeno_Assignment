const BASE_URL = (import.meta.env.VITE_API_URL as string) ?? "http://localhost:5000/api";

export async function apiPost<T>(path: string, body?: FormData | object): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
    headers: isForm ? undefined : body ? { "Content-Type": "application/json" } : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Request failed");
  return json;
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Request failed");
  return json;
}

export const downloadUrl = (fileId: string) => `${BASE_URL}/download/${fileId}`;
