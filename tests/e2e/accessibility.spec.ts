import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/yoga",
  "/sound",
  "/retreats",
  "/retreats/malta",
  "/experiences",
  "/experiences/meditation",
  "/our-story",
  "/our-people",
  "/malta",
  "/private-experiences",
  "/contact",
  "/privacy",
  "/terms",
  "/credits",
  "/admin/login",
];

test.use({ reducedMotion: "reduce" });

for (const route of routes) {
  test(`${route} has no WCAG A or AA violations`, async ({ page }) => {
    await page.goto(route, { waitUntil: "networkidle" });
    const results = await new AxeBuilder({ page: page as never })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const summary = results.violations.map(
      (violation) => `${violation.id} (${violation.impact}): ${violation.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" ; ")}`,
    );
    expect(summary, summary.join("\n")).toEqual([]);
  });
}

test("form fields are labelled and reachable by keyboard", async ({ page }) => {
  await page.goto("/contact");
  const select = page.getByLabel("What is your enquiry about?");
  await select.focus();
  for (const label of ["Name", "Email", "Phone (optional)", "Country (optional)", "Message (optional)"]) {
    await page.keyboard.press("Tab");
    await expect(page.getByLabel(label, { exact: true })).toBeFocused();
  }
  // The honeypot must never receive keyboard focus.
  await page.keyboard.press("Tab");
  await expect(page.getByLabel(/I agree that Sthira Yoga and Anāhata Sound may use these details/)).toBeFocused();
});

test("the FAQ opens with the keyboard", async ({ page }) => {
  await page.goto("/retreats/malta");
  const summary = page.locator("summary").filter({ hasText: "When is the retreat?" });
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Dates have not been confirmed. Register your interest")).toBeVisible();
});
