import { expect, test } from "@playwright/test";

const links = [
  { label: "Sound", path: "/sound" },
  { label: "Yoga", path: "/yoga" },
  { label: "Retreats", path: "/retreats" },
  { label: "Private Experiences", path: "/private-experiences" },
  { label: "Our Story", path: "/our-story" },
  { label: "Contact", path: "/contact" },
  { label: "Home", path: "/" },
];

test.describe("desktop navigation", () => {
  test.skip(({ isMobile }) => isMobile, "desktop only");

  test("primary links reach every section", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const link of links) {
      await nav.getByRole("link", { name: link.label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${link.path === "/" ? "localhost:3000/" : link.path}$`));
      // Recently visited pages stay mounted but hidden, so match by role.
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(nav.getByRole("link", { name: link.label, exact: true })).toHaveAttribute("aria-current", "page");
    }
  });

  test("the nav sits on one line and the header stays compact", async ({ page }) => {
    for (const width of [1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const header = page.locator("header").first();
      expect((await header.boundingBox())!.height).toBeLessThanOrEqual(80);
      const tops = await page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("link")
        .evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top)));
      expect(new Set(tops).size, `nav wraps at ${width}px`).toBe(1);
    }
  });

  test("hero calls to action lead to yoga, sound and retreats", async ({ page }) => {
    for (const [name, path] of [["Anāhata Sound", "/sound"], ["Sthira Yoga", "/yoga"], ["Retreats", "/retreats"]]) {
      await page.goto("/");
      await page.getByRole("main").getByRole("link", { name, exact: true }).first().click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
    }
  });

  test("keyboard users can skip to content and reach the nav", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: /Anāhata\s*×\s*Sthira\s*home/i })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Home" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Sound" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/sound$/);
  });

  test("the header turns solid after scrolling", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header").first();
    await expect(header).not.toHaveClass(/bg-ivory/);
    await page.mouse.wheel(0, 900);
    await expect(header).toHaveClass(/bg-ivory/);
  });

  test("in-page links still work after moving between pages", async ({ page }) => {
    // Both pages have an enquiry section. The hero button must reach this page's form.
    await page.goto("/yoga");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Private Experiences", exact: true }).click();
    await expect(page).toHaveURL(/\/private-experiences$/);
    await page.getByRole("main").getByRole("link", { name: "Enquire", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: "Tell us what you have in mind." })).toBeInViewport();
  });

  test("footer links work", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await footer.getByRole("link", { name: "Privacy" }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await page.getByRole("contentinfo").getByRole("link", { name: "Terms" }).click();
    await expect(page).toHaveURL(/\/terms$/);
  });
});

test.describe("mobile navigation", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile only");

  test("the menu opens, navigates and closes", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();

    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");

    // Escape closes and returns focus to the toggle.
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();

    await page.getByRole("button", { name: "Open menu" }).click();
    // Sound is one tap from the menu.
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Sound", exact: true }).click();
    await expect(page).toHaveURL(/\/sound$/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("the menu offers the register interest path", async ({ page }) => {
    await page.goto("/our-story");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Register interest" }).click();
    await expect(page).toHaveURL(/\/contact\?type=retreat$/);
    await expect(page.getByLabel("What is your enquiry about?")).toHaveValue("retreat");
  });
});
