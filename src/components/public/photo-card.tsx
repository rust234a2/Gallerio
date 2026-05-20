import Image from "next/image";
import type { PublicWork } from "@/lib/public-works";
import { TRACK_LABELS } from "@/lib/tracks";

export function PublicPhotoCard({ work }: { work: PublicWork }) {
  return (
    <article className="public-photo-card">
      <Image
        src={`/api/images/${work.id}`}
        alt={work.title}
        width={900}
        height={1200}
        sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw"
      />
      <div>
        <span>{TRACK_LABELS[work.track]}</span>
        <h3>{work.title}</h3>
        <p>{work.authorName}</p>
      </div>
    </article>
  );
}
