"use client";

import Link from "next/link";
import { useActionState } from "react";
import { TRACK_LABELS, TRACKS } from "@/lib/tracks";
import { submitWorks } from "./actions";

export default function SubmitPage() {
  const [state, action, pending] = useActionState(submitWorks, null);

  return (
    <main className="page">
      <Link href="/">返回首页</Link>
      <h1>提交摄影作品</h1>
      <p>无需注册。可一次上传多张照片，每张照片会生成独立投稿编号。</p>
      <form action={action} className="submit-form">
        <div className="field">
          <label htmlFor="authorName">作者姓名</label>
          <input id="authorName" name="authorName" required />
        </div>
        <div className="field">
          <label htmlFor="contact">联系方式</label>
          <input id="contact" name="contact" required />
        </div>
        <div className="field">
          <label htmlFor="title">作品标题</label>
          <input id="title" name="title" required />
        </div>
        <div className="field">
          <label htmlFor="track">赛道</label>
          <select id="track" name="track" required>
            {TRACKS.map((track) => (
              <option key={track} value={track}>
                {TRACK_LABELS[track]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="photos">上传照片</label>
          <input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
        </div>
        {state ? <p role="alert">{state.message}</p> : null}
        <button className="button" disabled={pending} type="submit">
          {pending ? "提交中" : "提交作品"}
        </button>
      </form>
    </main>
  );
}
