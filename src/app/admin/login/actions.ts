"use server";

import { redirect } from "next/navigation";
import { authenticateAdmin, setAdminSession } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

export async function loginAdmin(_state: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") || "");
  const password = String(formData.get("password") || "");
  const administrator = await authenticateAdmin(username, password);

  if (!administrator) {
    return { error: "用户名或密码不正确" };
  }

  await setAdminSession(administrator.id);
  redirect("/admin/works");
}
