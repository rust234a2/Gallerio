const DANGEROUS_CSV_PREFIX = /^[=+\-@\t\r]/;

export function quoteCsvCell(value: unknown) {
  const text = value === null || value === undefined ? "" : String(value);
  const safeText = DANGEROUS_CSV_PREFIX.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

export function buildCsv(rows: unknown[][]) {
  return rows.map((row) => row.map(quoteCsvCell).join(",")).join("\n");
}
