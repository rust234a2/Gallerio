"use client";

import { useActionState } from "react";
import { loginAdmin, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = {};

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(loginAdmin, initialState);

  return (
    <main className="page">
      <section className="public-title-block">
        <p>Gallerio Admin</p>
        <h1>管理员登录</h1>
      </section>
      <form action={formAction} style={{ display: "grid", gap: 16, maxWidth: 420 }}>
        <div className="field">
          <label htmlFor="username">用户名</label>
          <input id="username" name="username" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="password">密码</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {state.error ? (
          <p role="alert" style={{ color: "var(--danger)", margin: 0 }}>
            {state.error}
          </p>
        ) : null}
        <button className="button" type="submit" disabled={isPending}>
          {isPending ? "登录中..." : "登录"}
        </button>
      </form>
    </main>
  );
}
