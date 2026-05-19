import { describe, expect, it } from "vitest";
import { quoteCsvCell } from "@/lib/csv";

describe("quoteCsvCell", () => {
  it.each(["=SUM(A1:A2)", "+cmd", "-10", "@user", "\tTabbed", "\rCarriage"])(
    "prefixes dangerous spreadsheet values before quoting: %s",
    (value) => {
      expect(quoteCsvCell(value)).toBe(`"'${value.replaceAll('"', '""')}"`);
    }
  );

  it("quotes every cell and escapes double quotes", () => {
    expect(quoteCsvCell('He said "hello"')).toBe('"He said ""hello"""');
  });
});
