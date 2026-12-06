import Link from "next/link";
import { type ArticleSort, listArticles, SORT_OPTIONS } from "../lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; sort?: string | string[] }>;
}) {
  const { q: rawQ, sort: rawSort } = await searchParams;
  const q = (Array.isArray(rawQ) ? rawQ[0] : rawQ) ?? "";
  const sortParam = Array.isArray(rawSort) ? rawSort[0] : rawSort;
  const sort: ArticleSort =
    SORT_OPTIONS.find((o) => o.value === sortParam)?.value ?? "created_desc";
  const articles = await listArticles(q.trim() || undefined, sort);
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
          <select
            name="sort"
            data-testid="sort-select"
            aria-label="Sort articles"
            defaultValue={sort}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>{" "}
          <button type="submit" data-testid="search-submit">
            Search
          </button>
        </form>
      </search>
      <p data-testid="article-count" style={{ margin: "0 0 0.5rem", color: "#555" }}>
        {articles.length} {articles.length === 1 ? "article" : "articles"}
      </p>
      {articles.length === 0 && <p data-testid="no-results">No articles found.</p>}
      <ul data-testid="article-list" style={{ listStyle: "none", padding: 0 }}>
        {articles.map((a) => (
          <li key={a.id} data-testid="article-item" style={{ marginBottom: "1rem" }}>
            <Link href={`/articles/${a.id}`} data-testid="article-link">
              {a.title}
            </Link>
            <time
              data-testid="article-date"
              dateTime={a.createdAt}
              style={{ marginLeft: "0.5rem", fontStyle: "italic", color: "#555" }}
            >
              {new Date(a.createdAt).toLocaleDateString("en-US", {
                timeZone: "UTC",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </time>
            <p style={{ margin: "0.25rem 0", color: "#555" }}>{a.summary}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
