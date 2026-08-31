interface Runtime {
  id?: string;
  sendMessage: (message: unknown) => Promise<unknown>;
}

interface FetchOptions {
  signal?: AbortSignal;
  headers?: Record<string, string>;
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
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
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
      throw new Error(res?.error ?? "background fetch failed");
    }
    return res.data;
  });
}
