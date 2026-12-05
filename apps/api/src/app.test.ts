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
