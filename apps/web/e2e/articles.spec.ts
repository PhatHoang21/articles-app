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

test("searching by title filters the list", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("search-input").fill("sqlite");
  await page.getByTestId("search-submit").click();
  await expect(page).toHaveURL(/\?q=sqlite(&|$)/);
  await expect(page.getByTestId("article-item")).toHaveCount(1);
  await expect(page.getByTestId("article-link")).toHaveText("Getting started with SQLite");
  await expect(page.getByTestId("search-input")).toHaveValue("sqlite");
  await expect(page.getByTestId("no-results")).toHaveCount(0);
});

test("search with no match shows the empty state", async ({ page }) => {
  await page.goto("/?q=zzzz-no-such-title");
  await expect(page.getByTestId("no-results")).toHaveText("No articles found.");
  await expect(page.getByTestId("article-item")).toHaveCount(0);
});

const NEWEST_FIRST = [
  "Keeping APIs honest with OpenAPI",
  "Deploying by commit SHA",
  "Writing end-to-end tests",
  "Why server-side rendering",
  "Getting started with SQLite",
];

test("sort dropdown offers four options and defaults to newest first", async ({ page }) => {
  await page.goto("/");
  const select = page.getByTestId("sort-select");
  await expect(select).toHaveValue("created_desc");
  await expect(select.locator("option")).toHaveText([
    "Newest first",
    "Oldest first",
    "Title A–Z",
    "Title Z–A",
  ]);
  await expect(page.getByTestId("article-link")).toHaveText(NEWEST_FIRST);
});

test("choosing a sort option reorders the list and persists in the URL", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("sort-select").selectOption("title_asc");
  await page.getByTestId("search-submit").click();
  await expect(page).toHaveURL(/sort=title_asc/);
  await expect(page.getByTestId("article-link")).toHaveText([
    "Deploying by commit SHA",
    "Getting started with SQLite",
    "Keeping APIs honest with OpenAPI",
    "Why server-side rendering",
    "Writing end-to-end tests",
  ]);
  await page.reload();
  await expect(page.getByTestId("sort-select")).toHaveValue("title_asc");

  await page.getByTestId("sort-select").selectOption("created_asc");
  await page.getByTestId("search-submit").click();
  await expect(page.getByTestId("article-link")).toHaveText([...NEWEST_FIRST].reverse());
});

test("sort keeps the search term", async ({ page }) => {
  await page.goto("/?q=with");
  await page.getByTestId("sort-select").selectOption("title_desc");
  await page.getByTestId("search-submit").click();
  await expect(page).toHaveURL(/q=with/);
  await expect(page).toHaveURL(/sort=title_desc/);
  await expect(page.getByTestId("search-input")).toHaveValue("with");
  await expect(page.getByTestId("sort-select")).toHaveValue("title_desc");
  await expect(page.getByTestId("article-link")).toHaveText([
    "Keeping APIs honest with OpenAPI",
    "Getting started with SQLite",
  ]);
});

test("article count shows 5 articles above the list", async ({ page }) => {
  await page.goto("/");
  const count = page.getByTestId("article-count");
  await expect(count).toHaveText("5 articles");
  const countBox = await count.boundingBox();
  const listBox = await page.getByTestId("article-list").boundingBox();
  if (!countBox || !listBox) throw new Error("count or list not rendered");
  expect(countBox.y + countBox.height).toBeLessThanOrEqual(listBox.y);
});

test("article count is singular for one search result", async ({ page }) => {
  await page.goto("/?q=sqlite");
  await expect(page.getByTestId("article-item")).toHaveCount(1);
  await expect(page.getByTestId("article-count")).toHaveText("1 article");
});

test("article count is 0 with the empty state when nothing matches", async ({ page }) => {
  await page.goto("/?q=zzzz-no-such-title");
  await expect(page.getByTestId("article-count")).toHaveText("0 articles");
  await expect(page.getByTestId("no-results")).toHaveText("No articles found.");
});

const DATE_RE = /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/;

test("AC1 article date appears after the title on the same row", async ({ page }) => {
  await page.goto("/");
  const items = page.getByTestId("article-item");
  const n = await items.count();
  expect(n).toBe(5);
  for (let i = 0; i < n; i++) {
    const link = await items.nth(i).getByTestId("article-link").boundingBox();
    const date = await items.nth(i).getByTestId("article-date").boundingBox();
    if (!link || !date) throw new Error("link or date not rendered");
    expect(date.x).toBeGreaterThanOrEqual(link.x + link.width);
    expect(Math.abs(date.y + date.height / 2 - (link.y + link.height / 2))).toBeLessThan(
      link.height,
    );
  }
});

test("AC2 article date is italic and gray", async ({ page }) => {
  await page.goto("/");
  const date = page.getByTestId("article-date").first();
  await expect(date).toHaveCSS("font-style", "italic");
  await expect(date).toHaveCSS("color", "rgb(85, 85, 85)");
});

test("AC3 article date is formatted in UTC and matches createdAt", async ({ page }) => {
  await page.goto("/");
  const dates = page.getByTestId("article-date");
  const n = await dates.count();
  expect(n).toBe(5);
  for (let i = 0; i < n; i++) {
    const d = dates.nth(i);
    const iso = await d.getAttribute("datetime");
    expect(iso).toBeTruthy();
    const expected = new Date(iso as string).toLocaleDateString("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    await expect(d).toHaveText(expected);
    await expect(d).toHaveText(DATE_RE);
  }
});

test("AC4 article link text stays the title and date is not inside it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("article-link")).toHaveText([...NEWEST_FIRST]);
  await expect(page.getByTestId("article-link").first().getByTestId("article-date")).toHaveCount(0);
  await page.goto("/?q=sqlite");
  await expect(page.getByTestId("article-count")).toHaveText("1 article");
  await expect(page.getByTestId("article-date")).toHaveCount(1);
});

test("unknown article id shows 404", async ({ page }) => {
  const res = await page.goto("/articles/999999");
  expect(res?.status()).toBe(404);
  await expect(page.getByTestId("not-found")).toBeVisible();
});
