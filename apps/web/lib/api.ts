import type { Article, ArticleSummary } from "@articles/contract";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

export const SORT_OPTIONS = [
  { value: "created_desc", label: "Newest first" },
  { value: "created_asc", label: "Oldest first" },
  { value: "title_asc", label: "Title A–Z" },
  { value: "title_desc", label: "Title Z–A" },
] as const;

export type ArticleSort = (typeof SORT_OPTIONS)[number]["value"];

export async function listArticles(q?: string, sort?: ArticleSort): Promise<ArticleSummary[]> {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (sort) params.set("sort", sort);
  const query = params.toString();
  const url = query ? `${API_URL}/articles?${query}` : `${API_URL}/articles`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET /articles failed: ${res.status}`);
  return (await res.json()) as ArticleSummary[];
}

/** Returns null when the article does not exist (404) or the id is invalid (400). */
export async function getArticle(id: string): Promise<Article | null> {
  const res = await fetch(`${API_URL}/articles/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`GET /articles/${id} failed: ${res.status}`);
  return (await res.json()) as Article;
}
