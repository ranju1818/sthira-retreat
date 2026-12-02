import { expect, test, type Page } from "@playwright/test";
import { credentials, serviceClient } from "../helpers";

test.use({ reducedMotion: "reduce" });

async function signIn(page: Page, who: "admin" | "viewer") {
  const account = credentials()[who];
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  // Wait for the outcome so a later navigation never cancels the sign-in.
  if (who === "admin") await expect(page).toHaveURL(/\/admin$/);
  else await expect(alertIn(page)).toBeVisible();
}

/** The page's own alert, ignoring the framework's hidden route announcer. */
function alertIn(page: Page) {
  return page.locator('main [role="alert"]');
}

async function seedEnquiry(name: string, type = "retreat"): Promise<string> {
  const { data, error } = await serviceClient()
    .from("enquiries")
    .insert({
      type,
      name,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      country: "Malta",
      participants: 3,
      timing: "October",
      message: "Looking forward to hearing more.",
      consent_contact: true,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

test("admin pages are closed to signed-out visitors", async ({ page }) => {
  for (const path of ["/admin", "/admin/enquiries", "/admin/retreats", "/admin/experiences", "/admin/practitioners"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login/);
  }
  await expect(page.getByRole("heading", { name: "Admin sign-in" })).toBeVisible();
  const response = await page.goto("/admin/login");
  expect(response?.headers()["x-robots-tag"]).toContain("noindex");
});

test("wrong passwords are rejected without detail", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(credentials().admin.email);
  await page.getByLabel("Password").fill("definitely-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(alertIn(page)).toContainText("not recognised");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("a signed-up user without admin rights is refused", async ({ page }) => {
  await signIn(page, "viewer");
  await expect(alertIn(page)).toContainText("does not have admin access");
  await page.goto("/admin/enquiries");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("an admin can work an enquiry from new to contacted", async ({ page }) => {
  const id = await seedEnquiry("Workflow Person");
  await signIn(page, "admin");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(page.getByText("New, awaiting reply")).toBeVisible();

  await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Enquiries" }).click();
  await expect(page.getByRole("heading", { name: "Enquiries", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Workflow Person" }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/enquiries/${id}`));
  await expect(page.getByText("Looking forward to hearing more.")).toBeVisible();
  await expect(page.getByRole("link", { name: "workflow.person@example.com" })).toBeVisible();

  await page.getByLabel("Status", { exact: true }).selectOption("contacted");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.getByRole("status")).toContainText("Status updated");
  await expect(page.getByLabel("Status", { exact: true })).toHaveValue("contacted");

  await page.getByLabel("Add a note").fill("Replied by email, call arranged for Friday.");
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByRole("status")).toContainText("Note added");
  await expect(page.getByText("Replied by email, call arranged for Friday.")).toBeVisible();

  const { data } = await serviceClient().from("enquiries").select("status").eq("id", id).single();
  expect(data?.status).toBe("contacted");

  // Filters narrow the list.
  await page.goto("/admin/enquiries?status=contacted");
  await expect(page.getByRole("link", { name: "Workflow Person" })).toBeVisible();
  await page.goto("/admin/enquiries?status=closed");
  await expect(page.getByRole("link", { name: "Workflow Person" })).toHaveCount(0);
});

test("an admin can delete an enquiry only after confirming", async ({ page }) => {
  const id = await seedEnquiry("Erase Me", "general");
  await signIn(page, "admin");
  await page.goto(`/admin/enquiries/${id}`);
  await page.getByText("Delete this enquiry").click();
  await page.getByLabel("Type DELETE to confirm").fill("delete");
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(alertIn(page)).toContainText("Nothing was deleted");

  await page.getByText("Delete this enquiry").click();
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(page).toHaveURL(/\/admin\/enquiries\?saved=deleted/);
  const { count } = await serviceClient().from("enquiries").select("id", { count: "exact", head: true }).eq("id", id);
  expect(count).toBe(0);
});

test("the two partners are never shown as proposed, and network approval is managed in admin", async ({ page }) => {
  // George and Ranjith are partners. Their database rows still say "proposed" for George,
  // and that must not surface anywhere on the public site.
  await page.goto("/our-people");
  await expect(page.getByText("Ranjith", { exact: true })).toBeVisible();
  await expect(page.getByText("George Attard", { exact: true })).toBeVisible();
  await expect(page.getByText("Proposed practitioner", { exact: true })).toHaveCount(0);

  // A member of the wider network follows the approval workflow.
  await serviceClient().from("practitioners").upsert(
    {
      slug: "network-test",
      name: "Network Tester",
      role: "Massage practitioner",
      summary: "A test entry for the wider network.",
      approval: "proposed",
      is_visible: true,
      sort_order: 50,
    },
    { onConflict: "slug" },
  );
  await signIn(page, "admin");
  await page.goto("/admin/practitioners");
  const row = page.getByRole("region", { name: "Network Tester" });
  await row.getByLabel("Approval").selectOption("awaiting_approval");
  await row.getByRole("button", { name: "Save Network Tester" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");

  await page.goto("/our-people");
  await expect(page.getByRole("heading", { name: "Network Tester" })).toBeVisible();
  await expect(page.getByText("Awaiting confirmation", { exact: true })).toHaveCount(1);

  // Hiding someone removes them from the public site entirely.
  await page.goto("/admin/practitioners");
  await page.getByRole("region", { name: "Network Tester" }).getByLabel("Show on the public website").uncheck();
  await page.getByRole("region", { name: "Network Tester" }).getByRole("button", { name: "Save Network Tester" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.goto("/our-people");
  await expect(page.getByRole("heading", { name: "Network Tester" })).toHaveCount(0);

  await serviceClient().from("practitioners").delete().eq("slug", "network-test");
});

test("enquiries can be filtered by category and by practice", async ({ page }) => {
  await seedEnquiry("Sound Seeker", "sound");
  await seedEnquiry("Yoga Seeker", "private_yoga");
  await seedEnquiry("Abroad Seeker", "international_retreat");
  await signIn(page, "admin");

  await page.goto("/admin/enquiries");
  await page.getByRole("navigation", { name: "Filter by category" }).getByRole("link", { name: "Anāhata Sound" }).click();
  await expect(page).toHaveURL(/type=sound/);
  await expect(page.getByRole("link", { name: "Sound Seeker" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Yoga Seeker" })).toHaveCount(0);

  await page.getByRole("navigation", { name: "Filter by practice" }).getByRole("link", { name: "For Sthira Yoga" }).click();
  await expect(page).toHaveURL(/route=yoga/);
  await expect(page.getByRole("link", { name: "Yoga Seeker" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sound Seeker" })).toHaveCount(0);

  await page.getByRole("navigation", { name: "Filter by practice" }).getByRole("link", { name: "For Shared" }).click();
  await expect(page.getByRole("link", { name: "Abroad Seeker" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sound Seeker" })).toHaveCount(0);

  await page.getByRole("link", { name: "Sound Seeker" }).or(page.getByRole("link", { name: "Abroad Seeker" })).first().click();
  await expect(page.getByText("Routed to")).toBeVisible();
});

test("unpublishing content hides it from the public site", async ({ page }) => {
  await signIn(page, "admin");

  // Experience set to draft: its page returns 404.
  await page.goto("/admin/experiences");
  const soundForm = page.locator("form").filter({ has: page.locator('input[name="slug"][value="sound"]') });
  await soundForm.getByLabel("Publication").selectOption("draft");
  await soundForm.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  expect((await page.goto("/sound"))?.status()).toBe(404);
  await page.goto("/experiences");
  await expect(page.getByRole("heading", { name: "Sound journeys" })).toHaveCount(0);

  await page.goto("/admin/experiences");
  await soundForm.getByLabel("Publication").selectOption("published");
  await soundForm.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  expect((await page.goto("/sound"))?.status()).toBe(200);

  // Retreat edits reach the public page, and draft removes it.
  await page.goto("/admin/retreats");
  await page.getByLabel("Group size").fill("Small group (final number to be confirmed)");
  await page.getByRole("button", { name: "Save retreat" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.goto("/retreats/malta");
  await expect(page.getByText("Small group (final number to be confirmed)").first()).toBeVisible();

  await page.goto("/admin/retreats");
  await page.getByLabel("Publication").selectOption("draft");
  await page.getByRole("button", { name: "Save retreat" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  expect((await page.goto("/retreats/malta"))?.status()).toBe(404);

  await page.goto("/admin/retreats");
  await page.getByLabel("Publication").selectOption("published");
  await page.getByLabel("Group size").fill("Small group (number to be confirmed)");
  await page.getByRole("button", { name: "Save retreat" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  expect((await page.goto("/retreats/malta"))?.status()).toBe(200);
});

test("signing out ends the session", async ({ page }) => {
  await signIn(page, "admin");
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("the database refuses a non-admin session directly", async () => {
  // Signed in as a real user with no admin rights, straight against the API.
  const { createClient } = await import("@supabase/supabase-js");
  const { localSupabase } = await import("../helpers");
  const { apiUrl, publishableKey } = localSupabase();
  const client = createClient(apiUrl, publishableKey, { auth: { persistSession: false } });
  const { error } = await client.auth.signInWithPassword(credentials().viewer);
  expect(error).toBeNull();

  await seedEnquiry("Hidden From Viewer", "general");
  const { data: enquiries } = await client.from("enquiries").select("id");
  expect(enquiries ?? []).toHaveLength(0);
  const { data: isAdmin } = await client.rpc("current_user_is_admin");
  expect(isAdmin).toBe(false);
  const { data: updated } = await client.from("practitioners").update({ approval: "approved" }).eq("slug", "george-attard").select();
  expect(updated ?? []).toHaveLength(0);
  const { error: metricsError, data: metrics } = await client.rpc("enquiry_metrics");
  expect(metricsError === null ? metrics.total : 0).toBe(0);
});
