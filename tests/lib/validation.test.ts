import { describe, expect, it } from "vitest";
import { submissionSchema, workAdminUpdateSchema } from "@/lib/validation";

describe("submissionSchema", () => {
  it("accepts valid participant fields", () => {
    const result = submissionSchema.safeParse({
      title: "Morning Valley",
      track: "landscape",
      authorName: "Lin Shan",
      contact: "lin@example.com"
    });

    expect(result.success).toBe(true);
  });

  it("rejects an unknown track", () => {
    const result = submissionSchema.safeParse({
      title: "Work",
      track: "street",
      authorName: "Author",
      contact: "13800000000"
    });

    expect(result.success).toBe(false);
  });
});

describe("workAdminUpdateSchema", () => {
  it("accepts score boundaries", () => {
    expect(workAdminUpdateSchema.safeParse({ score: 0 }).success).toBe(true);
    expect(workAdminUpdateSchema.safeParse({ score: 100 }).success).toBe(true);
  });

  it("parses FormData-shaped boolean strings", () => {
    const result = workAdminUpdateSchema.safeParse({
      isStarred: "true",
      allowHomepageDisplay: "false",
      isSelected: false
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        isStarred: true,
        allowHomepageDisplay: false,
        isSelected: false
      });
    }
  });

  it("parses FormData-shaped score strings", () => {
    expect(workAdminUpdateSchema.parse({ score: "" }).score).toBeNull();
    expect(workAdminUpdateSchema.parse({ score: "   " }).score).toBeNull();
    expect(workAdminUpdateSchema.parse({ score: "0" }).score).toBe(0);
    expect(workAdminUpdateSchema.parse({ score: "92" }).score).toBe(92);
    expect(workAdminUpdateSchema.parse({ score: "100" }).score).toBe(100);
  });

  it("rejects scores outside 0 to 100", () => {
    expect(workAdminUpdateSchema.safeParse({ score: -1 }).success).toBe(false);
    expect(workAdminUpdateSchema.safeParse({ score: 101 }).success).toBe(false);
  });

  it("rejects invalid FormData-shaped scores", () => {
    expect(workAdminUpdateSchema.safeParse({ score: "-1" }).success).toBe(false);
    expect(workAdminUpdateSchema.safeParse({ score: "101" }).success).toBe(false);
    expect(workAdminUpdateSchema.safeParse({ score: "9.5" }).success).toBe(false);
    expect(workAdminUpdateSchema.safeParse({ score: "abc" }).success).toBe(false);
  });
});
