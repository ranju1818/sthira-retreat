import { expect, test, type Page } from "@playwright/test";
import { localSupabase, serviceClient } from "../helpers";

/**
 * Each test sends from its own pretend IP address so that per-address rate
 * limits in one test never affect another.
 */
let counter = 0;
function uniqueIp(): string {
  counter += 1;
  return `203.0.113.${(Date.now() + counter) % 250}`;
}

test.use({ reducedMotion: "reduce" });

test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": uniqueIp() });
});

/** The form rejects anything sent within 2.5 seconds of loading. People take longer. */
async function waitLikeAHuman(page: Page) {
  await page.waitForTimeout(2700);
}

async function countEnquiries(email: string): Promise<number> {
  const { count } = await serviceClient()
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("email", email);
  return count ?? 0;
}

function testEmail(label: string, testInfo: { project: { name: string } }): string {
  return `${label}-${testInfo.project.name}-${Date.now()}@example.com`;
}

test("retreat interest is saved to the database", async ({ page }, testInfo) => {
  const email = testEmail("retreat", testInfo);
  await page.goto("/retreats/malta");
  const form = page.getByTestId("enquiry-form");
  await form.scrollIntoViewIfNeeded();

  await form.getByLabel("Name").fill("Maya Test");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Country (optional)").fill("Ireland");
  await form.getByLabel("Preferred dates or time of year (optional)").fill("Spring");
  await form.getByLabel("Number of people (optional)").fill("2");
  await form.getByLabel("Message (optional)").fill("We would love to hear when dates are set.");
  await form.getByLabel(/I agree that Anāhata Sound and Sthira Yoga may use these details/).check();
  await form.getByLabel(/Tell me when retreat dates are announced/).check();
  await waitLikeAHuman(page);
  await form.getByRole("button", { name: "Register interest" }).click();

  await expect(page.getByTestId("enquiry-success")).toBeVisible();
  await expect(page.getByTestId("enquiry-success")).toContainText("has been received");

  const { data } = await serviceClient().from("enquiries").select("*").eq("email", email).single();
  expect(data).toMatchObject({
    type: "retreat",
    status: "new",
    name: "Maya Test",
    country: "Ireland",
    timing: "Spring",
    participants: 2,
    consent_contact: true,
    consent_updates: true,
    source_path: "/retreats/malta",
  });
  // Only a hash of the address is stored, never the address itself.
  expect(data.ip_hash).toMatch(/^[0-9a-f]{64}$/);
  expect(JSON.stringify(data)).not.toContain("203.0.113.");
});

test("each form saves the right enquiry type", async ({ page }, testInfo) => {
  const cases = [
    { path: "/yoga", type: "private_yoga" },
    { path: "/private-experiences", type: "private_experience" },
    { path: "/sound", type: "sound" },
    { path: "/experiences", type: "yoga_sound" },
  ];
  for (const item of cases) {
    const email = testEmail(item.type, testInfo);
    await page.setExtraHTTPHeaders({ "x-forwarded-for": uniqueIp() });
    await page.goto(item.path);
    const form = page.getByTestId("enquiry-form");
    await form.getByLabel("Name").fill("Type Check");
    await form.getByLabel("Email").fill(email);
    await form.getByLabel(/I agree that Anāhata Sound and Sthira Yoga may use these details/).check();
    await waitLikeAHuman(page);
    await form.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.getByTestId("enquiry-success")).toBeVisible();
    const { data } = await serviceClient().from("enquiries").select("type, source_path").eq("email", email).single();
    expect(data).toEqual({ type: item.type, source_path: item.path });
  }
});

test("the contact form offers every enquiry type and preselects from the link", async ({ page }, testInfo) => {
  await page.goto("/contact?type=partnership");
  const select = page.getByLabel("What is your enquiry about?");
  await expect(select).toHaveValue("partnership");
  await expect(select.locator("option")).toHaveText([
    "Anāhata Sound",
    "Sthira Yoga",
    "Yoga & Sound",
    "Malta Retreats",
    "International Retreats",
    "Private Experiences",
    "Partnerships",
    "General enquiry",
  ]);
  // Every category can be requested by link.
  for (const type of ["sound", "yoga_sound", "international_retreat"]) {
    await page.goto(`/contact?type=${type}`);
    await expect(page.getByLabel("What is your enquiry about?")).toHaveValue(type);
  }
  await page.goto("/contact?type=partnership");
  // Planning fields only appear for the types that need them.
  await expect(page.getByLabel("Number of people (optional)")).toBeHidden();
  await select.selectOption("retreat");
  await expect(page.getByLabel("Number of people (optional)")).toBeVisible();

  const email = testEmail("general", testInfo);
  await select.selectOption("general");
  await page.getByLabel("Name").fill("General Person");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/I agree that Anāhata Sound and Sthira Yoga may use these details/).check();
  await waitLikeAHuman(page);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByTestId("enquiry-success")).toBeVisible();
  expect(await countEnquiries(email)).toBe(1);
});

test("invalid input shows field errors and saves nothing", async ({ page }, testInfo) => {
  const email = testEmail("invalid", testInfo);
  await page.goto("/contact");
  await waitLikeAHuman(page);
  await page.getByRole("button", { name: "Send enquiry" }).click();

  await expect(page.getByTestId("enquiry-error")).toContainText("check the highlighted fields");
  await expect(page.locator('[data-field-error="name"]')).toContainText("your name");
  await expect(page.locator('[data-field-error="email"]')).toContainText("email address");
  await expect(page.locator('[data-field-error="consentContact"]')).toContainText("permission");
  await expect(page.getByLabel("Name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByTestId("enquiry-success")).toHaveCount(0);

  // What the visitor typed is kept so they can correct it.
  await page.getByLabel("Name").fill("Keeps Value");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel(/I agree that Anāhata Sound and Sthira Yoga may use these details/).check();
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator('[data-field-error="email"]')).toContainText("valid email");
  await expect(page.getByLabel("Name")).toHaveValue("Keeps Value");
  expect(await countEnquiries(email)).toBe(0);
});

test("spam protection: honeypot and instant submissions are rejected", async ({ page }, testInfo) => {
  const email = testEmail("spam", testInfo);
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Bot");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/I agree that Anāhata Sound and Sthira Yoga may use these details/).check();

  // Submitted immediately, faster than a person could.
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByTestId("enquiry-error")).toContainText("very quick");

  // Hidden field filled in, as a bot would.
  await waitLikeAHuman(page);
  await page.locator('input[name="company_website"]').evaluate((input: HTMLInputElement) => {
    input.value = "https://spam.example";
  });
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByTestId("enquiry-error")).toContainText("Nothing was saved");
  await expect(page.getByTestId("enquiry-success")).toHaveCount(0);
  expect(await countEnquiries(email)).toBe(0);
});

test("rate limiting stops a burst from one address", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "run once");
  test.setTimeout(120_000);
  await page.setExtraHTTPHeaders({ "x-forwarded-for": "198.51.100.77" });
  const stamp = Date.now();

  for (let attempt = 1; attempt <= 6; attempt += 1) {
    await page.goto("/contact");
    await page.getByLabel("Name").fill(`Burst ${attempt}`);
    await page.getByLabel("Email").fill(`burst-${stamp}-${attempt}@example.com`);
    await page.getByLabel(/I agree that Anāhata Sound and Sthira Yoga may use these details/).check();
    await waitLikeAHuman(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    if (attempt <= 5) {
      await expect(page.getByTestId("enquiry-success")).toBeVisible();
    } else {
      await expect(page.getByTestId("enquiry-error")).toContainText("wait an hour");
      await expect(page.getByTestId("enquiry-success")).toHaveCount(0);
    }
  }
  expect(await countEnquiries(`burst-${stamp}-6@example.com`)).toBe(0);
});

test("visitors cannot read or write enquiries through the public API", async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "run once");
  const { apiUrl, publishableKey } = localSupabase();
  const headers = { apikey: publishableKey, Authorization: `Bearer ${publishableKey}`, "Content-Type": "application/json" };

  const read = await request.get(`${apiUrl}/rest/v1/enquiries?select=*`, { headers });
  const rows = read.ok() ? await read.json() : [];
  expect(Array.isArray(rows) ? rows.length : 0).toBe(0);

  const write = await request.post(`${apiUrl}/rest/v1/enquiries`, {
    headers,
    data: { type: "general", name: "Direct", email: "direct@example.com", consent_contact: true },
  });
  expect(write.ok()).toBe(false);

  const notes = await request.get(`${apiUrl}/rest/v1/enquiry_notes?select=*`, { headers });
  expect(notes.ok() ? (await notes.json()).length : 0).toBe(0);

  const admins = await request.get(`${apiUrl}/rest/v1/admins?select=*`, { headers });
  expect(admins.ok() ? (await admins.json()).length : 0).toBe(0);

  // The submission function refuses a request without consent.
  const noConsent = await request.post(`${apiUrl}/rest/v1/rpc/submit_enquiry`, {
    headers,
    data: { p_type: "general", p_name: "No Consent", p_email: "noconsent@example.com", p_consent_contact: false },
  });
  expect(noConsent.ok()).toBe(false);
});
