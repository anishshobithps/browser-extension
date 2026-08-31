import { fetchJson } from "./http";

export interface Repo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
}

interface SearchResponse {
  items: Array<{
    id: number;
    full_name: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    html_url: string;
  }>;
}

export async function fetchTrending(
  limit: number,
  signal?: AbortSignal,
): Promise<Repo[]> {
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
  const url =
    `https://api.github.com/search/repositories?q=created:>${since}` +
    `&sort=stars&order=desc&per_page=${limit}`;
  const data = await fetchJson<SearchResponse>(url, { signal });
  return data.items.map((r) => ({
    id: r.id,
    name: r.full_name,
    description: r.description,
    language: r.language,
    stars: r.stargazers_count,
    url: r.html_url,
  }));
}
