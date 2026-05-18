import Link from "next/link";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getSelectedWorks } from "@/lib/public-works";

export const dynamic = "force-dynamic";

export default async function SelectedPage() {
  const works = await getSelectedWorks();

  return (
    <main className="public-page">
      <nav className="public-nav" aria-label="Public navigation">
        <Link href="/">Gallerio</Link>
        <div>
          <Link href="/submit">Submit</Link>
          <Link href="/gallery">Gallery</Link>
        </div>
      </nav>
      <section className="public-section">
        <div className="public-title-block">
          <p>Announcement</p>
          <h1>Selected Works</h1>
          <p>Featured photographs will appear here when the announcement is ready.</p>
        </div>
        {works.length > 0 ? (
          <div className="public-photo-grid">
            {works.map((work) => (
              <PublicPhotoCard key={work.id} work={work} />
            ))}
          </div>
        ) : (
          <p className="public-empty">No selected works have been announced yet.</p>
        )}
      </section>
    </main>
  );
}
