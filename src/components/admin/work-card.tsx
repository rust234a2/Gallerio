import type { Work } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Star, Trophy } from "lucide-react";
import { TRACK_LABELS } from "@/lib/tracks";

export function WorkCard({ href, isActive, work }: { href: string; isActive: boolean; work: Work }) {
  return (
    <Link className={`admin-work-card${isActive ? " active" : ""}`} href={href} aria-current={isActive ? "page" : undefined}>
      <Image
        src={`/admin/images/${work.id}`}
        alt={work.title}
        width={360}
        height={270}
        sizes="(max-width: 900px) 50vw, 220px"
        unoptimized
      />
      <div className="admin-work-card-body">
        <div>
          <span className="admin-track">{TRACK_LABELS[work.track]}</span>
          <h2>{work.title}</h2>
          <p>{work.authorName}</p>
          <p className="admin-code">{work.submissionCode}</p>
        </div>
        <div className="admin-card-footer">
          <strong>{work.score === null ? "Unscored" : `${work.score}`}</strong>
          <span className="admin-card-icons" aria-label="Work flags">
            {work.isStarred ? <Star size={15} fill="currentColor" aria-label="Starred" /> : null}
            {work.allowHomepageDisplay ? <Eye size={15} aria-label="Homepage display enabled" /> : <EyeOff size={15} aria-label="Homepage display disabled" />}
            {work.isSelected ? <Trophy size={15} aria-label="Selected" /> : null}
          </span>
        </div>
      </div>
    </Link>
  );
}
