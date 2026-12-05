import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "./app.js";

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp({ dbPath: ":memory:" });
});

afterAll(async () => {
  await app.close();
});

describe("GET /health", () => {
  it("returns ok", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: "ok" });
  });
});

describe("GET /articles", () => {
  it("lists seeded articles newest first, without body", async () => {
    const res = await app.inject({ method: "GET", url: "/articles" });
    expect(res.statusCode).toBe(200);
    const list = res.json() as Array<Record<string, unknown>>;
    expect(list).toHaveLength(5);
    expect(list[0]?.title).toBe("Keeping APIs honest with OpenAPI");
    expect(Object.keys(list[0] ?? {}).sort()).toEqual(["createdAt", "id", "summary", "title"]);
    const dates = list.map((a) => a.createdAt as string);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe("GET /articles?q", () => {
  const titles = async (url: string) =>
    ((await app.inject({ method: "GET", url })).json() as Array<{ title: string }>).map(
      (a) => a.title,
    );

  it("AC1: empty or blank q returns everything", async () => {
    for (const url of ["/articles?q=", "/articles?q=%20%20"]) {
      expect(await titles(url)).toHaveLength(5);
    }
    expect((await titles("/articles"))[0]).toBe("Keeping APIs honest with OpenAPI");
  });

  it("AC2: matches case-insensitively with the same shape and order", async () => {
    for (const q of ["sqlite", "SQLITE"]) {
      const res = await app.inject({ method: "GET", url: `/articles?q=${q}` });
      const list = res.json() as Array<Record<string, unknown>>;
      expect(list.map((a) => a.title)).toEqual(["Getting started with SQLite"]);
      expect(Object.keys(list[0] ?? {}).sort()).toEqual(["createdAt", "id", "summary", "title"]);
    }
    const all = await titles("/articles");
    const ing = await titles("/articles?q=ing");
    expect(ing.length).toBeGreaterThan(1);
    expect(ing).toEqual(all.filter((t) => t.toLowerCase().includes("ing")));
  });

  it("AC3: no match returns [] and % and _ are literal", async () => {
    for (const q of ["zzzz", "%25", "_"]) {
      const res = await app.inject({ method: "GET", url: `/articles?q=${q}` });
      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual([]);
    }
  });

  it("AC4: rejects over-length q and documents q in OpenAPI", async () => {
    const res = await app.inject({ method: "GET", url: `/articles?q=${"a".repeat(201)}` });
    expect(res.statusCode).toBe(400);
    const spec = app.swagger() as {
      paths: Record<string, { get: { parameters: Array<{ name: string; in: string }> } }>;
    };
    expect(spec.paths["/articles"]?.get.parameters).toContainEqual(
      expect.objectContaining({ name: "q", in: "query" }),
    );
  });
});

describe("GET /articles/:id", () => {
  it("returns one article with body", async () => {
    const res = await app.inject({ method: "GET", url: "/articles/1" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      id: 1,
      title: "Getting started with SQLite",
      body: expect.stringContaining("SQLite"),
    });
  });

  it("returns 404 JSON for a missing article", async () => {
    const res = await app.inject({ method: "GET", url: "/articles/9999" });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: "not_found", message: "article 9999 not found" });
  });

  it("returns 400 for a non-numeric id", async () => {
    const res = await app.inject({ method: "GET", url: "/articles/abc" });
    expect(res.statusCode).toBe(400);
  });
});
