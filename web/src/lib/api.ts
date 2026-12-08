const baseUrl = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
