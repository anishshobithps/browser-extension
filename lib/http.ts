export class HttpError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export async function fetchJson<T>(
  url: string,
  options: { signal?: AbortSignal; headers?: Record<string, string> } = {},
): Promise<T> {
  const res = await fetch(url, {
    signal: options.signal,
    headers: { Accept: "application/json", ...options.headers },
  });
  if (!res.ok) throw new HttpError(`${url} -> ${res.status}`, res.status);
  return res.json() as Promise<T>;
}
