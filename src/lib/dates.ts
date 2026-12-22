/** "2026-05-24" → "MAY 24, 2026" (photo post subtitle). */
export function formatPostDateLong(iso: string): string {
  return new Date(`${iso}T00:00:00Z`)
    .toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    })
    .toUpperCase();
}

/** "2026-07-14" → "2026.07.14" (display format used in the design). */
export function formatPostDate(iso: string): string {
  return iso.replaceAll("-", ".");
}
