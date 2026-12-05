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
  await expect(page).toHaveURL(/\?q=sqlite$/);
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

test("unknown article id shows 404", async ({ page }) => {
  const res = await page.goto("/articles/999999");
  expect(res?.status()).toBe(404);
  await expect(page.getByTestId("not-found")).toBeVisible();
});
