import Link from "next/link";
import { listArticles } from "../lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const articles = await listArticles();
  return (
    <main>
      <h1>Latest articles</h1>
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
