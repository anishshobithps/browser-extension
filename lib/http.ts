interface Runtime {
  id?: string;
  sendMessage: (message: unknown) => Promise<unknown>;
}

interface FetchOptions {
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

/** Thrown for any non-2xx response, from either fetch path. `status` lets a
 *  widget tell "your key is wrong" (401/403) apart from "the network is
 *  down" (no status, or 5xx), instead of one generic error for both. */
export class HttpError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

function extensionRuntime(): Runtime | null {
  const rt = (globalThis as unknown as { chrome?: { runtime?: Runtime } })
    .chrome?.runtime;
  return rt?.id ? rt : null;
}

async function directJson<T>(url: string, options: FetchOptions): Promise<T> {
  const res = await fetch(url, {
    signal: options.signal,
    headers: { Accept: "application/json", ...options.headers },
  });
  if (!res.ok) throw new HttpError(`${url} -> ${res.status}`, res.status);
  return res.json() as Promise<T>;
}

function withAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) {
    return Promise.reject(new DOMException("Aborted", "AbortError"));
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", onAbort, { once: true });
    promise
      .then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", onAbort));
  });
}

export interface BgFetchResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
  status?: number;
}

export function fetchJson<T>(url: string, options: FetchOptions = {}): Promise<T> {
  const rt = extensionRuntime();
  if (!rt) return directJson<T>(url, options);

  return withAbort(
    rt.sendMessage({
      type: "fetch-json",
      url,
      headers: options.headers,
    }) as Promise<BgFetchResponse<T>>,
    options.signal,
  ).then((res) => {
    if (!res?.ok || res.data === undefined) {
      throw new HttpError(res?.error ?? "background fetch failed", res?.status);
    }
    return res.data;
  });
}
