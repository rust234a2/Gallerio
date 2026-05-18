import { z } from "zod";
import { TRACKS } from "@/lib/tracks";

export const submissionSchema = z.object({
  title: z.string().trim().min(1).max(120),
  track: z.enum(TRACKS),
  authorName: z.string().trim().min(1).max(80),
  contact: z.string().trim().min(3).max(120)
});

export const workAdminUpdateSchema = z.object({
  score: z.coerce.number().int().min(0).max(100).nullable().optional(),
  privateComment: z.string().trim().max(2000).nullable().optional(),
  isStarred: z.coerce.boolean().optional(),
  allowHomepageDisplay: z.coerce.boolean().optional(),
  isSelected: z.coerce.boolean().optional()
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
export type WorkAdminUpdateInput = z.infer<typeof workAdminUpdateSchema>;
