import type { Work } from "@prisma/client";
import Image from "next/image";
import { Eye, EyeOff, Star, Trash2, Trophy } from "lucide-react";
import { deleteWorkAction, saveWorkEvaluation, toggleWorkFlag } from "@/app/admin/works/actions";
import { TRACK_LABELS } from "@/lib/tracks";

function ToggleForm({
  active,
  field,
  label,
  workId
}: {
  active: boolean;
  field: "isStarred" | "allowHomepageDisplay" | "isSelected";
  label: string;
  workId: string;
}) {
  return (
    <form action={toggleWorkFlag}>
      <input type="hidden" name="workId" value={workId} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={String(!active)} />
      <button className={`button secondary admin-toggle${active ? " active" : ""}`} type="submit" aria-pressed={active}>
        {label}
      </button>
    </form>
  );
}

export function WorkEditor({ work }: { work: Work }) {
  return (
    <aside className="admin-panel" aria-label="当前作品编辑器">
      <Image
        className="admin-editor-image"
        src={`/admin/images/${work.id}`}
        alt={work.title}
        width={960}
        height={720}
        sizes="(max-width: 900px) 100vw, 420px"
        priority
        unoptimized
      />
      <div className="admin-editor-heading">
        <span>{TRACK_LABELS[work.track]}</span>
        <h2>{work.title}</h2>
        <p>
          {work.submissionCode} · {work.authorName} · {work.contact}
        </p>
      </div>

      <form action={saveWorkEvaluation} className="admin-score-form">
        <input type="hidden" name="workId" value={work.id} />
        <div className="field">
          <label htmlFor={`score-${work.id}`}>评分</label>
          <input
            id={`score-${work.id}`}
            name="score"
            type="number"
            min="0"
            max="100"
            inputMode="numeric"
            defaultValue={work.score === null ? "" : work.score}
          />
        </div>
        <div className="field">
          <label htmlFor={`privateComment-${work.id}`}>内部备注</label>
          <textarea id={`privateComment-${work.id}`} name="privateComment" defaultValue={work.privateComment || ""} />
        </div>
        <button className="button" type="submit">
          保存评审
        </button>
      </form>

      <div className="admin-toggle-grid" aria-label="作品状态开关">
        <ToggleForm workId={work.id} field="isStarred" active={work.isStarred} label={work.isStarred ? "取消标星" : "标星"} />
        <ToggleForm
          workId={work.id}
          field="allowHomepageDisplay"
          active={work.allowHomepageDisplay}
          label={work.allowHomepageDisplay ? "隐藏首页展示" : "允许首页展示"}
        />
        <ToggleForm workId={work.id} field="isSelected" active={work.isSelected} label={work.isSelected ? "取消入选" : "设为入选"} />
      </div>

      <div className="admin-status-row" aria-label="当前状态">
        <span>
          <Star size={16} fill={work.isStarred ? "currentColor" : "none"} aria-hidden="true" />
          {work.isStarred ? "已标星" : "未标星"}
        </span>
        <span>
          {work.allowHomepageDisplay ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
          {work.allowHomepageDisplay ? "首页展示中" : "不在首页展示"}
        </span>
        <span>
          <Trophy size={16} aria-hidden="true" />
          {work.isSelected ? "已入选" : "未入选"}
        </span>
      </div>

      <form action={deleteWorkAction} className="admin-delete-form">
        <input type="hidden" name="workId" value={work.id} />
        <label>
          <input name="confirmDelete" type="checkbox" required />
          确认删除这件作品和照片文件
        </label>
        <button className="button danger" type="submit">
          <Trash2 size={16} aria-hidden="true" />
          删除作品
        </button>
      </form>
    </aside>
  );
}
