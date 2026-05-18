import { describe, expect, it } from "vitest";
import { createSubmissionCode } from "@/lib/submission-code";

describe("createSubmissionCode", () => {
  it("creates stable contest-shaped codes", () => {
    const code = createSubmissionCode(new Date("2026-05-18T10:00:00Z"), "abc123");
    expect(code).toBe("G20260518-ABC123");
  });

  it("uppercases and trims the random segment", () => {
    const code = createSubmissionCode(new Date("2026-01-02T00:00:00Z"), "  x9z  ");
    expect(code).toBe("G20260102-X9Z");
  });

  it("rejects an empty random segment", () => {
    expect(() => createSubmissionCode(new Date("2026-05-18T10:00:00Z"), "   ")).toThrow(
      "Submission code segment must be alphanumeric"
    );
  });

  it("rejects random segments with punctuation", () => {
    expect(() => createSubmissionCode(new Date("2026-05-18T10:00:00Z"), "abc-123")).toThrow(
      "Submission code segment must be alphanumeric"
    );
  });
});
