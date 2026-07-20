function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Wrap occurrences of the search terms in <mark>.
 *
 * Splitting on a capturing group puts the matched text at odd indices, which
 * avoids re-testing with a /g regex (whose lastIndex is stateful and would skip
 * alternating matches).
 */
export default function Highlight({
  text,
  terms,
}: {
  text: string;
  terms: string[];
}) {
  const patterns = terms
    .map((term) => term.trim())
    .filter((term) => term.length > 0)
    .map(escapeRegExp);

  if (patterns.length === 0) return <>{text}</>;

  const parts = text.split(new RegExp(`(${patterns.join("|")})`, "gi"));

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <mark
            key={index}
            className="rounded-sm bg-amber-200 px-0.5 text-inherit dark:bg-amber-400/30"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
