"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { deleteWork, updateWork } from "@/lib/work-service";

const FLAG_FIELDS = ["isStarred", "allowHomepageDisplay", "isSelected"] as const;

type FlagField = (typeof FLAG_FIELDS)[number];

function isFlagField(field: string): field is FlagField {
  return (FLAG_FIELDS as readonly string[]).includes(field);
}

function getRequiredString(formData: FormData, field: string) {
  const value = formData.get(field);
  if (typeof value !== "string" || value.length === 0) {
    throw new Error("Invalid administrator update");
  }
  return value;
}

export async function saveWorkEvaluation(formData: FormData) {
  await requireAdmin();

  const workId = getRequiredString(formData, "workId");
  const scoreValue = formData.get("score");
  const privateCommentValue = formData.get("privateComment");

  await updateWork(workId, {
    score: scoreValue,
    privateComment: typeof privateCommentValue === "string" ? privateCommentValue : ""
  });

  revalidatePath("/admin/works");
}

export async function toggleWorkFlag(formData: FormData) {
  await requireAdmin();

  const workId = getRequiredString(formData, "workId");
  const field = getRequiredString(formData, "field");
  const value = getRequiredString(formData, "value");

  if (!isFlagField(field)) {
    throw new Error("Unsupported flag");
  }

  await updateWork(workId, { [field]: value });
  revalidatePath("/admin/works");
}

export async function deleteWorkAction(formData: FormData) {
  await requireAdmin();

  const workId = getRequiredString(formData, "workId");
  const confirmed = formData.get("confirmDelete") === "on";

  if (!confirmed) {
    throw new Error("Delete confirmation is required");
  }

  await deleteWork(workId);
  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/selected");
  revalidatePath("/admin/works");
  revalidatePath("/admin/ranking");
  redirect("/admin/works");
}
