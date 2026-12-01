"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { CONTENT_TAG } from "@/lib/content";
import { ENQUIRY_STATUSES } from "@/lib/enquiry";
import { createSessionClient } from "@/lib/supabase/server";

export type LoginState = { error: string | null };

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/* ------------------------------------------------------------------- Auth */

export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = field(formData, "email");
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  if (!email || !password) return { error: "Enter your email address and password." };

  const supabase = await createSessionClient();
  if (!supabase) return { error: "Sign-in is not available until Supabase is configured." };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // One message for every failure, so the form never reveals which accounts exist.
  if (error) return { error: "Those details were not recognised." };

  const { data: isAdmin } = await supabase.rpc("current_user_is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { error: "This account does not have admin access." };
  }

  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await createSessionClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}

/* -------------------------------------------------------------- Enquiries */

const uuid = z.uuid();

export async function updateEnquiryStatus(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = uuid.safeParse(field(formData, "id"));
  const status = z.enum(ENQUIRY_STATUSES).safeParse(field(formData, "status"));
  if (!id.success || !status.success) redirect("/admin/enquiries");

  const { error } = await supabase.from("enquiries").update({ status: status.data }).eq("id", id.data);
  redirect(`/admin/enquiries/${id.data}?${error ? "error=status" : "saved=status"}`);
}

export async function addEnquiryNote(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  const id = uuid.safeParse(field(formData, "id"));
  const body = z.string().min(1).max(4000).safeParse(field(formData, "body"));
  if (!id.success) redirect("/admin/enquiries");
  if (!body.success) redirect(`/admin/enquiries/${id.data}?error=note`);

  const { error } = await supabase.from("enquiry_notes").insert({
    enquiry_id: id.data,
    author_id: user.id,
    author_email: user.email ?? null,
    body: body.data,
  });
  redirect(`/admin/enquiries/${id.data}?${error ? "error=note" : "saved=note"}`);
}

export async function deleteEnquiry(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = uuid.safeParse(field(formData, "id"));
  if (!id.success) redirect("/admin/enquiries");
  if (field(formData, "confirm") !== "DELETE") redirect(`/admin/enquiries/${id.data}?error=delete`);

  const { error } = await supabase.from("enquiries").delete().eq("id", id.data);
  if (error) redirect(`/admin/enquiries/${id.data}?error=delete`);
  redirect("/admin/enquiries?saved=deleted");
}

/* ---------------------------------------------------------------- Content */

const slug = z.string().regex(/^[a-z0-9-]{1,60}$/);

const retreatSchema = z.object({
  slug,
  title: z.string().min(1).max(140),
  summary: z.string().min(1).max(600),
  location: z.string().max(140),
  duration: z.string().max(140),
  group_size: z.string().max(140),
  status: z.enum(["draft", "published"]),
  confirmation: z.enum(["proposed", "confirmed"]),
});

export async function updateRetreat(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const parsed = retreatSchema.safeParse({
    slug: field(formData, "slug"),
    title: field(formData, "title"),
    summary: field(formData, "summary"),
    location: field(formData, "location"),
    duration: field(formData, "duration"),
    group_size: field(formData, "group_size"),
    status: field(formData, "status"),
    confirmation: field(formData, "confirmation"),
  });
  if (!parsed.success) redirect("/admin/retreats?error=invalid");

  const { slug: key, ...values } = parsed.data;
  const { error } = await supabase.from("retreats").update(values).eq("slug", key);
  if (error) redirect("/admin/retreats?error=save");
  updateTag(CONTENT_TAG);
  redirect(`/admin/retreats?saved=${key}`);
}

const experienceSchema = z.object({
  slug,
  title: z.string().min(1).max(140),
  summary: z.string().min(1).max(600),
  status: z.enum(["draft", "published"]),
});

export async function updateExperience(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const parsed = experienceSchema.safeParse({
    slug: field(formData, "slug"),
    title: field(formData, "title"),
    summary: field(formData, "summary"),
    status: field(formData, "status"),
  });
  if (!parsed.success) redirect("/admin/experiences?error=invalid");

  const { slug: key, ...values } = parsed.data;
  const { error } = await supabase.from("experiences").update(values).eq("slug", key);
  if (error) redirect("/admin/experiences?error=save");
  updateTag(CONTENT_TAG);
  redirect(`/admin/experiences?saved=${key}`);
}

const practitionerSchema = z.object({
  name: z.string().min(1).max(140),
  role: z.string().min(1).max(140),
  summary: z.string().max(800),
  website_url: z
    .string()
    .max(300)
    .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Website must start with https://")
    .transform((v) => (v === "" ? null : v)),
  approval: z.enum(["proposed", "awaiting_approval", "approved"]),
  is_visible: z.boolean(),
});

function practitionerInput(formData: FormData) {
  return {
    name: field(formData, "name"),
    role: field(formData, "role"),
    summary: field(formData, "summary"),
    website_url: field(formData, "website_url"),
    approval: field(formData, "approval"),
    is_visible: formData.get("is_visible") === "on",
  };
}

export async function updatePractitioner(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const key = slug.safeParse(field(formData, "slug"));
  const parsed = practitionerSchema.safeParse(practitionerInput(formData));
  if (!key.success || !parsed.success) redirect("/admin/practitioners?error=invalid");

  const { error } = await supabase.from("practitioners").update(parsed.data).eq("slug", key.data);
  if (error) redirect("/admin/practitioners?error=save");
  updateTag(CONTENT_TAG);
  redirect(`/admin/practitioners?saved=${key.data}`);
}

export async function createPractitioner(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const parsed = practitionerSchema.safeParse(practitionerInput(formData));
  if (!parsed.success) redirect("/admin/practitioners?error=invalid");

  const base = parsed.data.name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  const key = `${base || "practitioner"}-${Math.random().toString(36).slice(2, 6)}`;

  const { error } = await supabase.from("practitioners").insert({ ...parsed.data, slug: key, sort_order: 100 });
  if (error) redirect("/admin/practitioners?error=save");
  updateTag(CONTENT_TAG);
  redirect(`/admin/practitioners?saved=${key}`);
}

export async function deletePractitioner(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const key = slug.safeParse(field(formData, "slug"));
  if (!key.success) redirect("/admin/practitioners?error=invalid");

  const { error } = await supabase.from("practitioners").delete().eq("slug", key.data);
  if (error) redirect("/admin/practitioners?error=save");
  updateTag(CONTENT_TAG);
  redirect("/admin/practitioners?saved=removed");
}
