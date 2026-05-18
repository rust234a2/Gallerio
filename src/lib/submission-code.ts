export function createSubmissionCode(date: Date, randomSegment: string) {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const segment = randomSegment.trim().toUpperCase();

  if (!/^[A-Z0-9]+$/.test(segment)) {
    throw new Error("Submission code segment must be alphanumeric");
  }

  return `G${yyyy}${mm}${dd}-${segment}`;
}
