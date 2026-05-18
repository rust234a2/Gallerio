import { z } from "zod";
import { TRACKS } from "@/lib/tracks";

const scoreSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.coerce.number().int().min(0).max(100).nullable()
);

const formBooleanSchema = z.union([
  z.boolean(),
  z.enum(["true", "false"]).transform((value) => value === "true")
]);

export const submissionSchema = z.object({
  title: z.string().trim().min(1).max(120),
  track: z.enum(TRACKS),
  authorName: z.string().trim().min(1).max(80),
  contact: z.string().trim().min(3).max(120)
});

export const workAdminUpdateSchema = z.object({
  score: scoreSchema.optional(),
  privateComment: z.string().trim().max(2000).nullable().optional(),
  isStarred: formBooleanSchema.optional(),
  allowHomepageDisplay: formBooleanSchema.optional(),
  isSelected: formBooleanSchema.optional()
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
export type WorkAdminUpdateInput = z.infer<typeof workAdminUpdateSchema>;
