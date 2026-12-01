"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { signIn, type LoginState } from "@/app/admin/actions";

export const adminInputClass =
  "mt-1.5 block w-full rounded-none border border-sage-deep/70 bg-white/60 px-3 py-2.5 text-base text-charcoal focus:border-olive";

export const adminLabelClass = "block text-[0.8125rem] font-medium text-charcoal";

const adminNav = [
  { label: "Overview", href: "/admin" },
  { label: "Enquiries", href: "/admin/enquiries" },
  { label: "Retreats", href: "/admin/retreats" },
  { label: "Experiences", href: "/admin/experiences" },
  { label: "Practitioners", href: "/admin/practitioners" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {adminNav.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block px-3 py-2 text-[0.9375rem] transition-colors ${
                  active ? "bg-ivory text-olive-deep" : "text-ivory/80 hover:bg-olive hover:text-ivory"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Submit button that shows progress while its form’s server action runs. */
export function SubmitButton({
  children,
  pendingLabel = "Saving",
  tone = "primary",
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  tone?: "primary" | "quiet" | "danger";
}) {
  const { pending } = useFormStatus();
  const tones = {
    primary: "bg-olive text-ivory hover:bg-olive-deep",
    quiet: "border border-charcoal/50 text-charcoal hover:bg-charcoal hover:text-ivory",
    danger: "border border-danger text-danger hover:bg-danger hover:text-ivory",
  };
  return (
    <button
      type="submit"
      aria-busy={pending}
      aria-disabled={pending}
      // Stays focusable while saving. Repeat clicks are ignored until the save settles.
      onClick={(event) => {
        if (pending) event.preventDefault();
      }}
      className={`inline-flex select-none items-center justify-center whitespace-nowrap px-5 py-2.5 text-[0.75rem] font-medium uppercase leading-none tracking-[0.12em] transition-colors aria-disabled:opacity-60 ${tones[tone]}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

export function LoginForm({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });
  return (
    <form action={action} className="space-y-5">
      {state.error ? (
        <p role="alert" className="border border-danger/50 bg-ivory-deep px-4 py-3 text-[0.9375rem] text-danger">
          {state.error}
        </p>
      ) : null}
      <fieldset disabled={disabled} className="space-y-5">
        <legend className="sr-only">Admin sign-in</legend>
        <div>
          <label htmlFor="email" className={adminLabelClass}>
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="username" required className={adminInputClass} />
        </div>
        <div>
          <label htmlFor="password" className={adminLabelClass}>
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={adminInputClass}
          />
        </div>
        <button
          type="submit"
          aria-busy={pending}
          aria-disabled={pending}
          onClick={(event) => {
            if (pending) event.preventDefault();
          }}
          className="w-full select-none bg-olive px-5 py-3.5 text-[0.8125rem] font-medium uppercase leading-none tracking-[0.14em] text-ivory transition-colors hover:bg-olive-deep disabled:opacity-60"
        >
          {pending ? "Signing in" : "Sign in"}
        </button>
      </fieldset>
    </form>
  );
}
