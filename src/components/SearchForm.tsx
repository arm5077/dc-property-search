import type { Mode } from "@/lib/search-params";

/**
 * Plain GET form — no client JS. Search state lives in the URL, so results are
 * shareable and the back button restores them after visiting a property.
 *
 * The mode tabs are submit buttons rather than links: clicking one submits the
 * form with that mode, which preserves whatever the user has already typed.
 */
export default function SearchForm({ q, mode }: { q: string; mode: Mode }) {
  const placeholder =
    mode === "owner"
      ? "Owner name — e.g. Smith, or an LLC name"
      : "Address or SSL — e.g. 1600 Pennsylvania Ave";

  return (
    <form action="/" method="get" className="flex flex-col gap-3">
      {/*
        The search row is FIRST in DOM order on purpose, then moved below the
        tabs visually with `order`.

        Pressing Enter in a text field triggers implicit submission, which uses
        the form's *default button* — the first submit button in tree order.
        When the tabs came first, Enter submitted the "By owner" tab's
        value and silently threw the user back to owner mode. Keeping the
        Search button (which carries the currently selected mode) first makes
        Enter and clicking Search behave identically.
      */}
      <div className="order-2 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder={placeholder}
          aria-label={mode === "owner" ? "Owner name" : "Property address"}
          className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-accent"
        />
        <button
          type="submit"
          name="mode"
          value={mode}
          className="rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-white"
        >
          Search
        </button>
      </div>

      <div className="order-1 inline-flex w-fit rounded-lg border border-border bg-surface p-1">
        {(["owner", "address"] as const).map((option) => (
          <button
            key={option}
            type="submit"
            name="mode"
            value={option}
            aria-pressed={mode === option}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              mode === option ? "bg-accent text-white" : "text-muted hover:text-foreground"
            }`}
          >
            {option === "owner" ? "By owner" : "By address"}
          </button>
        ))}
      </div>
    </form>
  );
}
