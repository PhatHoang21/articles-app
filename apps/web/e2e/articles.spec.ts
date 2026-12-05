import { expect, test } from "@playwright/test";

const SEEDED_TITLES = [
  "Getting started with SQLite",
  "Why server-side rendering",
  "Writing end-to-end tests",
  "Deploying by commit SHA",
  "Keeping APIs honest with OpenAPI",
];

test("home page lists the seeded articles", async ({ page }) => {
  await page.goto("/");
  const list = page.getByTestId("article-list");
  await expect(list).toBeVisible();
  for (const title of SEEDED_TITLES) {
    await expect(list.getByRole("link", { name: title, exact: true })).toBeVisible();
  }
});

test("clicking an article opens its detail page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Writing end-to-end tests", exact: true }).click();
  await expect(page).toHaveURL(/\/articles\/\d+$/);
  await expect(page.getByTestId("article-title")).toHaveText("Writing end-to-end tests");
  await expect(page.getByTestId("article-body")).toContainText(
    "End-to-end tests drive a real browser",
  );
});

test("each article shows its created date under the title", async ({ page }) => {
  await page.goto("/");
  const items = page.getByTestId("article-item");
  const count = await items.count();
  expect(count).toBeGreaterThan(0);
  await expect(page.getByTestId("article-date")).toHaveCount(count);
  const item = items.filter({ hasText: "Writing end-to-end tests" });
  await expect(item.getByTestId("article-date")).toHaveText("15 Nov 2026");
  const linkBox = await item.getByTestId("article-link").boundingBox();
  const dateBox = await item.getByTestId("article-date").boundingBox();
  expect(dateBox?.y ?? 0).toBeGreaterThan(linkBox?.y ?? 0);
});

test("unknown article id shows 404", async ({ page }) => {
  const res = await page.goto("/articles/999999");
  expect(res?.status()).toBe(404);
  await expect(page.getByTestId("not-found")).toBeVisible();
});
