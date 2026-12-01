/** Save and error feedback shown at the top of admin content pages. */
export function AdminNotice({ saved, error }: { saved?: string; error?: string }) {
  if (error) {
    return (
      <p role="alert" className="mt-5 border border-danger/50 bg-ivory-deep px-4 py-3 text-danger">
        {error === "invalid"
          ? "Nothing was saved. Please check the fields: titles and summaries are required, and websites must start with https://."
          : "The change could not be saved. Please try again."}
      </p>
    );
  }
  if (saved) {
    return (
      <p role="status" className="mt-5 border border-olive/40 bg-ivory-deep px-4 py-3">
        {saved === "removed" ? "Removed." : "Saved. The public website now shows this change."}
      </p>
    );
  }
  return null;
}
