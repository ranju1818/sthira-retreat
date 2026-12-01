import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, SubmitButton } from "@/components/admin-ui";
import { signOut } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";

async function SignedInAs() {
  const { user } = await requireAdmin();
  return <p className="truncate text-[0.8125rem] text-ivory/70">{user.email}</p>;
}

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="on-dark bg-olive-deep text-ivory lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 lg:block lg:pb-8 lg:pt-7">
          <Link href="/admin" className="font-serif text-[1.35rem] font-medium uppercase leading-none tracking-[0.3em]">
            Sthira
          </Link>
          <p className="label text-sand lg:mt-3">Admin</p>
        </div>
        <div className="px-2 pb-3 lg:flex-1">
          {/* The active link depends on the URL, which is only known at request time. */}
          <Suspense fallback={<div className="h-10" aria-hidden />}>
            <AdminNav />
          </Suspense>
        </div>
        <div className="hidden border-t border-line-dark px-5 py-5 lg:block">
          <Suspense fallback={null}>
            <SignedInAs />
          </Suspense>
          <div className="mt-3 flex items-center gap-4 text-[0.8125rem]">
            {/* No prefetch: admin pages must not trigger public page renders. */}
            <Link href="/" prefetch={false} className="link">
              View site
            </Link>
            <form action={signOut}>
              <button type="submit" className="link">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <Suspense fallback={<div className="h-64 animate-pulse bg-ivory-deep" aria-label="Loading" />}>{children}</Suspense>
        <div className="mt-12 border-t border-line pt-5 lg:hidden">
          <form action={signOut}>
            <SubmitButton tone="quiet" pendingLabel="Signing out">
              Sign out
            </SubmitButton>
          </form>
        </div>
      </main>
    </div>
  );
}
