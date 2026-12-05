import swagger from "@fastify/swagger";
import Fastify, { type FastifyInstance } from "fastify";
import { type Db, openDb } from "./db.js";

export interface AppOptions {
  dbPath: string;
  logger?: boolean;
}

const articleSummary = {
  $id: "ArticleSummary",
  type: "object",
  required: ["id", "title", "summary", "createdAt"],
  properties: {
    id: { type: "integer" },
    title: { type: "string" },
    summary: { type: "string" },
    createdAt: { type: "string", format: "date-time" },
  },
} as const;

const article = {
  $id: "Article",
  type: "object",
  required: ["id", "title", "summary", "body", "createdAt"],
  properties: { ...articleSummary.properties, body: { type: "string" } },
} as const;

const error = {
  $id: "Error",
  type: "object",
  required: ["error", "message"],
  properties: { error: { type: "string" }, message: { type: "string" } },
} as const;

const SUMMARY_COLUMNS = "id, title, summary, created_at AS createdAt";

export async function buildApp(opts: AppOptions): Promise<FastifyInstance> {
  const app = Fastify({ logger: opts.logger ?? false });
  const db: Db = openDb(opts.dbPath);
  app.addHook("onClose", async () => db.close());

  await app.register(swagger, {
    openapi: {
      openapi: "3.1.0",
      info: { title: "articles-api", version: "1.0.0" },
    },
    refResolver: {
      buildLocalReference: (json, _baseUri, _fragment, i) => (json.$id as string) ?? `def-${i}`,
    },
  });

  app.addSchema(articleSummary);
  app.addSchema(article);
  app.addSchema(error);

  app.get(
    "/health",
    {
      schema: {
        operationId: "getHealth",
        response: {
          200: {
            type: "object",
            required: ["status"],
            properties: { status: { type: "string" } },
          },
        },
      },
    },
    async () => ({ status: "ok" }),
  );

  app.get<{ Querystring: { q?: string } }>(
    "/articles",
    {
      schema: {
        operationId: "listArticles",
        querystring: {
          type: "object",
          properties: { q: { type: "string", maxLength: 200 } },
        },
        response: {
          200: { type: "array", items: { $ref: "ArticleSummary#" } },
          400: { $ref: "Error#" },
        },
      },
    },
    async (req) => {
      const q = (req.query.q ?? "").trim();
      if (!q) {
        return db
          .prepare(`SELECT ${SUMMARY_COLUMNS} FROM articles ORDER BY created_at DESC, id DESC`)
          .all();
      }
      const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      return db
        .prepare(
          `SELECT ${SUMMARY_COLUMNS} FROM articles WHERE title LIKE ? ESCAPE '\\' ORDER BY created_at DESC, id DESC`,
        )
        .all(pattern);
    },
  );

  app.get<{ Params: { id: number } }>(
    "/articles/:id",
    {
      schema: {
        operationId: "getArticle",
        params: {
          type: "object",
          required: ["id"],
          properties: { id: { type: "integer", minimum: 1 } },
        },
        response: {
          200: { $ref: "Article#" },
          400: { $ref: "Error#" },
          404: { $ref: "Error#" },
        },
      },
    },
    async (req, reply) => {
      const row = db
        .prepare(`SELECT ${SUMMARY_COLUMNS}, body FROM articles WHERE id = ?`)
        .get(req.params.id);
      if (!row) {
        return reply
          .code(404)
          .send({ error: "not_found", message: `article ${req.params.id} not found` });
      }
      return row;
    },
  );

  return app;
}
