import { notFound } from "next/navigation";
import { getArticle } from "../../../lib/api";

export const dynamic = "force-dynamic";

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();
  return (
    <main>
      <h1 data-testid="article-title">{article.title}</h1>
      <p style={{ color: "#555" }}>{new Date(article.createdAt).toDateString()}</p>
      <p data-testid="article-body" style={{ lineHeight: 1.6 }}>
        {article.body}
      </p>
    </main>
  );
}
