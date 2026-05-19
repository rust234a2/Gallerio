import type { Work } from "@prisma/client";
import Image from "next/image";
import { Eye, EyeOff, Star, Trophy } from "lucide-react";
import { saveWorkEvaluation, toggleWorkFlag } from "@/app/admin/works/actions";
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
    <aside className="admin-panel" aria-label="Selected work editor">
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
          <label htmlFor={`score-${work.id}`}>Score</label>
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
          <label htmlFor={`privateComment-${work.id}`}>Private comment</label>
          <textarea id={`privateComment-${work.id}`} name="privateComment" defaultValue={work.privateComment || ""} />
        </div>
        <button className="button" type="submit">
          Save evaluation
        </button>
      </form>

      <div className="admin-toggle-grid" aria-label="Work flags">
        <ToggleForm workId={work.id} field="isStarred" active={work.isStarred} label={work.isStarred ? "Unstar" : "Star"} />
        <ToggleForm
          workId={work.id}
          field="allowHomepageDisplay"
          active={work.allowHomepageDisplay}
          label={work.allowHomepageDisplay ? "Hide from homepage" : "Allow homepage"}
        />
        <ToggleForm workId={work.id} field="isSelected" active={work.isSelected} label={work.isSelected ? "Unselect" : "Select"} />
      </div>

      <div className="admin-status-row" aria-label="Current status">
        <span>
          <Star size={16} fill={work.isStarred ? "currentColor" : "none"} aria-hidden="true" />
          {work.isStarred ? "Starred" : "Not starred"}
        </span>
        <span>
          {work.allowHomepageDisplay ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
          {work.allowHomepageDisplay ? "Homepage visible" : "Homepage hidden"}
        </span>
        <span>
          <Trophy size={16} aria-hidden="true" />
          {work.isSelected ? "Selected" : "Not selected"}
        </span>
      </div>
    </aside>
  );
}
