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

test("unknown article id shows 404", async ({ page }) => {
  const res = await page.goto("/articles/999999");
  expect(res?.status()).toBe(404);
  await expect(page.getByTestId("not-found")).toBeVisible();
});
