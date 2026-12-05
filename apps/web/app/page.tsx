import Link from "next/link";
import { listArticles } from "../lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q: rawQ } = await searchParams;
  const q = (Array.isArray(rawQ) ? rawQ[0] : rawQ) ?? "";
  const articles = await listArticles(q.trim() || undefined);
  return (
    <main>
      <h1>Latest articles</h1>
      <search>
        <form method="get" action="/" style={{ marginBottom: "1rem" }}>
          <input
            type="search"
            name="q"
            defaultValue={q}
            data-testid="search-input"
            aria-label="Search by title"
            maxLength={200}
          />{" "}
          <button type="submit" data-testid="search-submit">
            Search
          </button>
        </form>
      </search>
      {articles.length === 0 && <p data-testid="no-results">No articles found.</p>}
      <ul data-testid="article-list" style={{ listStyle: "none", padding: 0 }}>
        {articles.map((a) => (
          <li key={a.id} data-testid="article-item" style={{ marginBottom: "1rem" }}>
            <Link href={`/articles/${a.id}`} data-testid="article-link">
              {a.title}
            </Link>
            <p style={{ margin: "0.25rem 0", color: "#555" }}>{a.summary}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
