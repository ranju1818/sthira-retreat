"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState, startTransition } from "react";
import { CaretDown, CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { submitEnquiry } from "@/app/actions/enquiry";
import {
  ENQUIRY_TYPES,
  ENQUIRY_TYPE_LABELS,
  INTEREST_TYPES,
  TYPES_WITH_PLANNING,
  isEnquiryType,
  type EnquiryFieldErrors,
  type EnquiryFormState,
  type EnquiryType,
} from "@/lib/enquiry";

const fieldClass =
  "mt-2 block w-full rounded-none border-0 border-b border-sage-deep bg-transparent px-0 py-2.5 text-[1.0625rem] text-charcoal placeholder:text-ink-soft/70 focus:border-olive focus:shadow-[0_1px_0_0_var(--color-olive)] aria-[invalid=true]:border-danger disabled:cursor-not-allowed";

const initialState: EnquiryFormState = { status: "idle" };

function Field({
  label,
  name,
  error,
  optional = false,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  optional?: boolean;
  hint?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => React.ReactNode;
}) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className="text-[0.875rem] font-medium text-charcoal">
        {label}
        {optional ? <span className="font-normal text-ink-soft"> (optional)</span> : null}
      </label>
      {children({ id, "aria-describedby": describedBy || undefined, "aria-invalid": error ? true : undefined })}
      {hint ? (
        <p id={`${id}-hint`} className="mt-2 text-[0.8125rem] text-ink-soft">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} data-field-error={name} className="mt-2 text-[0.875rem] font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function EnquiryForm({
  enabled,
  defaultType = "general",
  types = ENQUIRY_TYPES,
  sourcePath,
  submitLabel,
}: {
  /** False when the backend is not configured. The form is then inert. */
  enabled: boolean;
  defaultType?: EnquiryType;
  types?: readonly EnquiryType[];
  sourcePath: string;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(submitEnquiry, initialState);
  const [type, setType] = useState<EnquiryType>(defaultType);
  const startedAt = useRef(0);
  const successRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Records when the form became usable. Bots usually submit instantly.
  // Kept in a ref, not a hidden input, so re-renders can never reset it.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status === "success") successRef.current?.focus();
    if (state.status === "error") {
      // Go straight to the first field that needs attention. The alert is
      // still announced to screen readers through role="alert".
      const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      (firstInvalid ?? alertRef.current)?.focus();
    }
  }, [state]);

  const errors: EnquiryFieldErrors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const showPlanning = TYPES_WITH_PLANNING.includes(type);

  if (state.status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        data-testid="enquiry-success"
        className="border border-olive/40 bg-ivory-deep px-7 py-10 focus:outline-none md:px-10 md:py-12"
      >
        <CheckCircle aria-hidden size={34} weight="light" className="text-olive" />
        <h3 className="display-3 mt-5">Thank you. Your enquiry has been received.</h3>
        <p className="mt-4 max-w-[52ch] text-ink-soft">
          Your message goes to the practice it concerns, and the reply comes by email. Nothing is booked or charged at this stage.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      data-testid="enquiry-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (!enabled || pending) return;
        const data = new FormData(event.currentTarget);
        data.set("started_at", String(startedAt.current));
        startTransition(() => formAction(data));
      }}
    >
      {!enabled ? (
        <div role="note" data-testid="enquiry-unavailable" className="mb-8 flex gap-4 border border-terracotta-deep/40 bg-ivory-deep px-6 py-5">
          <WarningCircle aria-hidden size={22} className="mt-0.5 shrink-0 text-terracotta-deep" />
          <p className="text-[0.9375rem]">
            Enquiries are not open on this preview yet, so this form can’t be sent. No information you type here is
            stored.
          </p>
        </div>
      ) : null}

      {state.status === "error" ? (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="alert"
          data-testid="enquiry-error"
          className="mb-8 flex gap-4 border border-danger/50 bg-ivory-deep px-6 py-5 focus:outline-none"
        >
          <WarningCircle aria-hidden size={22} className="mt-0.5 shrink-0 text-danger" />
          <p className="text-[0.9375rem]">{state.message}</p>
        </div>
      ) : null}

      <fieldset disabled={!enabled} className="grid gap-x-10 gap-y-8 md:grid-cols-2">
        <legend className="sr-only">Enquiry details</legend>

        {types.length > 1 ? (
          <div className="md:col-span-2">
            <Field label="What is your enquiry about?" name="type" error={errors.type}>
              {(props) => (
                <div className="relative">
                  <select
                    {...props}
                    name="type"
                    value={type}
                    onChange={(event) => {
                      if (isEnquiryType(event.target.value)) setType(event.target.value);
                    }}
                    className={`${fieldClass} appearance-none pr-8`}
                  >
                    {types.map((value) => (
                      <option key={value} value={value}>
                        {ENQUIRY_TYPE_LABELS[value]}
                      </option>
                    ))}
                  </select>
                  <CaretDown aria-hidden size={14} className="pointer-events-none absolute right-1 top-1/2 mt-1 -translate-y-1/2" />
                </div>
              )}
            </Field>
          </div>
        ) : (
          <input type="hidden" name="type" value={type} />
        )}

        <Field label="Name" name="name" error={errors.name}>
          {(props) => <input {...props} name="name" type="text" autoComplete="name" required maxLength={120} className={fieldClass} />}
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          {(props) => (
            <input {...props} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} className={fieldClass} />
          )}
        </Field>
        <Field label="Phone" name="phone" optional error={errors.phone}>
          {(props) => <input {...props} name="phone" type="tel" autoComplete="tel" maxLength={40} className={fieldClass} />}
        </Field>
        <Field label="Country" name="country" optional error={errors.country}>
          {(props) => <input {...props} name="country" type="text" autoComplete="country-name" maxLength={80} className={fieldClass} />}
        </Field>

        {showPlanning ? (
          <>
            <Field
              label="Preferred dates or time of year"
              name="timing"
              optional
              error={errors.timing}
              hint="A rough idea is fine."
            >
              {(props) => <input {...props} name="timing" type="text" maxLength={200} className={fieldClass} />}
            </Field>
            <Field label="Number of people" name="participants" optional error={errors.participants}>
              {(props) => (
                <input {...props} name="participants" type="number" inputMode="numeric" min={1} max={500} className={fieldClass} />
              )}
            </Field>
          </>
        ) : null}

        <div className="md:col-span-2">
          <Field
            label="Message"
            name="message"
            optional
            error={errors.message}
            hint="Please don’t include medical or health details. If something is relevant, we’ll talk privately."
          >
            {(props) => <textarea {...props} name="message" rows={5} maxLength={4000} className={`${fieldClass} resize-y`} />}
          </Field>
        </div>

        {/* Honeypot. Hidden from people and assistive technology. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Company website
            <input name="company_website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <input type="hidden" name="sourcePath" value={sourcePath} />

        <div className="space-y-4 md:col-span-2">
          <div>
            <label className="flex items-start gap-3 text-[0.9375rem]">
              <input
                type="checkbox"
                name="consentContact"
                required
                aria-invalid={errors.consentContact ? true : undefined}
                className="mt-1 h-4.5 w-4.5 shrink-0 accent-olive"
              />
              <span>
                I agree that Sthira Yoga and Anāhata Sound may use these details to reply to my enquiry, as described in the{" "}
                <Link href="/privacy" className="link">
                  privacy information
                </Link>
                .
              </span>
            </label>
            {errors.consentContact ? (
              <p data-field-error="consentContact" className="mt-2 pl-8 text-[0.875rem] font-medium text-danger">
                {errors.consentContact}
              </p>
            ) : null}
          </div>
          <label className="flex items-start gap-3 text-[0.9375rem]">
            <input type="checkbox" name="consentUpdates" className="mt-1 h-4.5 w-4.5 shrink-0 accent-olive" />
            <span>
              Tell me when retreat dates are announced. <span className="text-ink-soft">(optional)</span>
            </span>
          </label>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            aria-busy={pending}
            aria-disabled={pending}
            className="inline-flex select-none items-center justify-center gap-3 whitespace-nowrap bg-olive px-8 py-4 text-[0.8125rem] font-medium uppercase leading-none tracking-[0.14em] text-ivory transition-colors duration-200 hover:bg-olive-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:opacity-70"
          >
            {pending ? "Sending" : (submitLabel ?? (INTEREST_TYPES.includes(type) ? "Register interest" : "Send enquiry"))}
            {pending ? (
              <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border border-ivory/40 border-t-ivory" />
            ) : null}
          </button>
          <p className="mt-4 text-[0.8125rem] text-ink-soft">No payment is taken and nothing is booked through this form.</p>
        </div>
      </fieldset>
    </form>
  );
}

/** Contact page variant: preselects the enquiry type from ?type= in the URL. */
export function EnquiryFormFromQuery(props: Omit<React.ComponentProps<typeof EnquiryForm>, "defaultType">) {
  const requested = useSearchParams().get("type");
  return <EnquiryForm {...props} defaultType={isEnquiryType(requested) ? requested : "general"} />;
}
