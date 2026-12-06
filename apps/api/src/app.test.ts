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

describe("GET /articles?sort", () => {
  type Row = { id: number; title: string; createdAt: string };
  const rows = async (url: string) => (await app.inject({ method: "GET", url })).json() as Row[];

  it("AC1: default order is newest first", async () => {
    const list = await rows("/articles");
    const dates = list.map((a) => a.createdAt);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(await rows("/articles?sort=created_desc")).toEqual(list);
  });

  it("AC2: created_asc is oldest first, created_desc newest first", async () => {
    const asc = (await rows("/articles?sort=created_asc")).map((a) => a.createdAt);
    expect(asc).toEqual([...asc].sort());
    const desc = (await rows("/articles?sort=created_desc")).map((a) => a.createdAt);
    expect(desc).toEqual([...desc].sort().reverse());
    expect(asc).toEqual([...desc].reverse());
  });

  it("AC3: title sorts are case-insensitive", async () => {
    const key = (t: string) => t.toLowerCase();
    const asc = (await rows("/articles?sort=title_asc")).map((a) => a.title);
    expect(asc.map(key)).toEqual(asc.map(key).sort());
    const desc = (await rows("/articles?sort=title_desc")).map((a) => a.title);
    expect(desc).toEqual([...asc].reverse());
  });

  it("AC4: invalid sort is 400 and sort combines with q", async () => {
    const bad = await app.inject({ method: "GET", url: "/articles?sort=bogus" });
    expect(bad.statusCode).toBe(400);
    const all = await rows("/articles?sort=title_asc");
    const filtered = await rows("/articles?q=ing&sort=title_asc");
    expect(filtered.length).toBeGreaterThan(1);
    expect(filtered).toEqual(all.filter((a) => a.title.toLowerCase().includes("ing")));
  });

  it("AC5: sort is documented as an enum query parameter", () => {
    const spec = app.swagger() as {
      paths: Record<
        string,
        { get: { parameters: Array<{ name: string; in: string; schema: { enum?: string[] } }> } }
      >;
    };
    const p = spec.paths["/articles"]?.get.parameters.find((x) => x.name === "sort");
    expect(p?.in).toBe("query");
    expect(p?.schema.enum).toEqual(["created_desc", "created_asc", "title_asc", "title_desc"]);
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
