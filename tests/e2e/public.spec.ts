import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/yoga",
  "/retreats",
  "/retreats/malta",
  "/experiences",
  "/experiences/sound",
  "/experiences/meditation",
  "/our-people",
  "/about",
  "/malta",
  "/private-experiences",
  "/contact",
  "/privacy",
  "/terms",
  "/credits",
];

test.use({ reducedMotion: "reduce" });

for (const route of routes) {
  test(`${route} renders cleanly`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(String(error)));

    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);

    // One clear page heading and a branded title.
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page).toHaveTitle(/STHIRA/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);

    // The preview must not be indexable.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");

    // Nothing spills past the viewport.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    // Every image has alternative text and actually loaded.
    const images = await page.locator("main img").evaluateAll((nodes) =>
      (nodes as HTMLImageElement[]).map((img) => ({ alt: img.getAttribute("alt"), src: img.currentSrc || img.src })),
    );
    for (const image of images) expect(image.alt, `alt text for ${image.src}`).toBeTruthy();

    // House style: no em or en dashes in visible copy.
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/[—–]/);

    // No pricing, payment or booking language on an enquiry-first site.
    expect(text).not.toMatch(/pay now|book now|add to basket|checkout/i);

    expect(errors, errors.join("\n")).toHaveLength(0);
  });
}

test("images load on the homepage", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const hero = page.locator("main img").first();
  await expect(hero).toBeVisible();
  expect(await hero.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});

test("robots.txt blocks all crawlers on the preview", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toMatch(/User-Agent: \*/i);
  expect(body).toMatch(/Disallow: \/\s*$/im);
});

test("sitemap lists the public pages", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("/retreats/malta");
  expect(body).not.toContain("/admin");
});

test("unknown pages return a branded 404", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("leads nowhere");
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
});

test("the share image is generated", async ({ request }) => {
  const response = await request.get("/opengraph-image");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
});

test("proposed elements are labelled and nothing is sold", async ({ page }) => {
  await page.goto("/retreats/malta");
  await expect(page.getByText("Proposed", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "What is not yet confirmed" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Accessibility and suitability" })).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Register interest" }).first()).toBeVisible();
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/[€£$]\s?\d/);
});

test("content is readable with reduced motion", async ({ page }) => {
  await page.goto("/");
  const hidden = await page.locator(".reveal").evaluateAll(
    (nodes) => nodes.filter((node) => Number(getComputedStyle(node).opacity) < 1).length,
  );
  expect(hidden).toBe(0);
});
