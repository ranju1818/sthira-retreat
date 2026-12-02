import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm, SubmitButton } from "@/components/admin-ui";
import { signOut } from "@/app/admin/actions";
import { isSupabaseConfigured } from "@/lib/env";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in" };

async function LoginPanel({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams;
  const configured = isSupabaseConfigured();

  let signedIn = false;
  if (configured) {
    const supabase = await createSessionClient();
    const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
    if (data.user) {
      const { data: isAdmin } = await supabase!.rpc("current_user_is_admin");
      if (isAdmin === true) redirect("/admin");
      signedIn = true;
    }
  }

  return (
    <>
      {!configured ? (
        <p role="note" className="mb-6 border border-terracotta-deep/40 bg-ivory-deep px-4 py-3">
          Supabase is not configured for this deployment, so sign-in is unavailable. Set SUPABASE_URL and
          SUPABASE_PUBLISHABLE_KEY, then redeploy.
        </p>
      ) : null}
      {reason === "forbidden" || signedIn ? (
        <div role="alert" className="mb-6 border border-danger/50 bg-ivory-deep px-4 py-3">
          <p className="text-danger">This account does not have admin access.</p>
          {signedIn ? (
            <form action={signOut} className="mt-3">
              <SubmitButton tone="quiet" pendingLabel="Signing out">
                Sign out
              </SubmitButton>
            </form>
          ) : null}
        </div>
      ) : null}
      {!signedIn ? <LoginForm disabled={!configured} /> : null}
    </>
  );
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <p className="font-serif text-[1.75rem] font-medium uppercase leading-none tracking-[0.3em]">Sthira</p>
        <h1 className="mt-8 font-serif text-[2rem] leading-tight">Admin sign-in</h1>
        <p className="mb-8 mt-2 text-ink-soft">For authorised operators only. Enquiries contain personal information.</p>
        <Suspense fallback={<div className="h-56 animate-pulse bg-ivory-deep" aria-hidden />}>
          <LoginPanel searchParams={searchParams} />
        </Suspense>
        <p className="mt-10 text-[0.875rem]">
          <Link href="/" prefetch={false} className="link">
            Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
