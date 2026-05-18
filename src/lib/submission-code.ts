export function createSubmissionCode(date: Date, randomSegment: string) {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const segment = randomSegment.trim().toUpperCase();

  return `G${yyyy}${mm}${dd}-${segment}`;
}
