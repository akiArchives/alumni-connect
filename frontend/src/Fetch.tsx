export async function Fetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  // default to include credentials for same-origin API calls
  const defaultInit: RequestInit = { credentials: "include" };
  const mergedInit = { ...defaultInit, ...(init || {}) } as RequestInit;
  const res = await fetch(endpoint, mergedInit);
  if (!res.ok) {
    throw new Error(`Error ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}