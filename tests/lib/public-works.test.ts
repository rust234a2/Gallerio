import { describe, expect, it } from "vitest";
import { publicWorkSelect } from "@/lib/public-works";

describe("publicWorkSelect", () => {
  it("selects only public-safe work fields", () => {
    expect(publicWorkSelect).toEqual({
      id: true,
      title: true,
      track: true,
      authorName: true,
      createdAt: true
    });

    expect(publicWorkSelect).not.toHaveProperty("contact");
    expect(publicWorkSelect).not.toHaveProperty("score");
    expect(publicWorkSelect).not.toHaveProperty("privateComment");
    expect(publicWorkSelect).not.toHaveProperty("isStarred");
    expect(publicWorkSelect).not.toHaveProperty("allowHomepageDisplay");
    expect(publicWorkSelect).not.toHaveProperty("isSelected");
  });
});
