import { describe, expect, it } from "vitest";
import { buildWorkUpdateData } from "@/lib/work-service";

describe("buildWorkUpdateData", () => {
  it("returns exact update data for provided administrator fields", () => {
    expect(
      buildWorkUpdateData({
        score: 97,
        privateComment: "Final round candidate",
        isStarred: true,
        allowHomepageDisplay: false,
        isSelected: true
      })
    ).toEqual({
      score: 97,
      privateComment: "Final round candidate",
      isStarred: true,
      allowHomepageDisplay: false,
      isSelected: true
    });
  });

  it("rejects invalid score 101", () => {
    expect(() => buildWorkUpdateData({ score: 101 })).toThrow("Invalid administrator update");
  });
});
