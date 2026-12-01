import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { CREDENTIALS_FILE, serviceClient, type TestCredentials } from "./helpers";

/**
 * Prepares the local database for a test run:
 *  - an admin user and a signed-up user with no admin rights
 *  - an empty enquiries table
 *  - managed content reset to its seeded state
 * Passwords are generated per run and written to a git-ignored file.
 */
export default async function globalSetup() {
  const supabase = serviceClient();
  const creds: TestCredentials = {
    admin: { email: "admin@sthira.test", password: randomBytes(18).toString("base64url") },
    viewer: { email: "viewer@sthira.test", password: randomBytes(18).toString("base64url") },
  };

  const { data: existing, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listError) throw new Error(`Local Supabase is not reachable. Run "npx supabase start". (${listError.message})`);

  const ids: Record<string, string> = {};
  for (const account of [creds.admin, creds.viewer]) {
    const found = existing.users.find((u) => u.email === account.email);
    if (found) {
      const { error } = await supabase.auth.admin.updateUserById(found.id, { password: account.password });
      if (error) throw error;
      ids[account.email] = found.id;
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email: account.email,
        password: account.password,
        email_confirm: true,
      });
      if (error || !data.user) throw error ?? new Error("user not created");
      ids[account.email] = data.user.id;
    }
  }

  const { error: adminError } = await supabase
    .from("admins")
    .upsert({ user_id: ids[creds.admin.email], email: creds.admin.email });
  if (adminError) throw adminError;
  await supabase.from("admins").delete().eq("user_id", ids[creds.viewer.email]);

  await supabase.from("enquiries").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("practitioners").delete().not("slug", "in", "(founder,george-attard,olgica)");
  await supabase.from("practitioners").update({ approval: "proposed", is_visible: true }).in("slug", ["george-attard", "olgica"]);
  await supabase.from("experiences").update({ status: "published" }).neq("slug", "");
  await supabase.from("retreats").update({ status: "published", confirmation: "proposed" }).eq("slug", "malta");

  mkdirSync(dirname(CREDENTIALS_FILE), { recursive: true });
  writeFileSync(CREDENTIALS_FILE, JSON.stringify(creds));
}
