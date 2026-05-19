import { describe, expect, it } from "vitest";
import { sortRankedWorks } from "@/lib/work-service";

describe("sortRankedWorks", () => {
  it("sorts higher scores first and older submissions as tie breaker", () => {
    const works = [
      { score: 88, createdAt: new Date("2026-05-19"), submissionCode: "B" },
      { score: 92, createdAt: new Date("2026-05-20"), submissionCode: "C" },
      { score: 92, createdAt: new Date("2026-05-18"), submissionCode: "A" }
    ];

    expect(sortRankedWorks(works).map((work) => work.submissionCode)).toEqual(["A", "C", "B"]);
  });

  it("uses submission code as the final deterministic tie breaker", () => {
    const createdAt = new Date("2026-05-19T10:00:00.000Z");
    const works = [
      { score: 92, createdAt, submissionCode: "G20260519-C" },
      { score: 92, createdAt, submissionCode: "G20260519-A" },
      { score: 92, createdAt, submissionCode: "G20260519-B" }
    ];

    expect(sortRankedWorks(works).map((work) => work.submissionCode)).toEqual([
      "G20260519-A",
      "G20260519-B",
      "G20260519-C"
    ]);
  });
});
