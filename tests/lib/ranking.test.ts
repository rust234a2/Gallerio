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
});
