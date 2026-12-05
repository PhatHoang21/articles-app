import type { Article, ArticleSummary } from "@articles/contract";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

export async function listArticles(): Promise<ArticleSummary[]> {
  const res = await fetch(`${API_URL}/articles`, { cache: "no-store" });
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
