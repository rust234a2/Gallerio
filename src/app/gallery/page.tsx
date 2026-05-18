import Link from "next/link";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getGalleryWorks } from "@/lib/public-works";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const works = await getGalleryWorks();

  return (
    <main className="public-page">
      <nav className="public-nav" aria-label="Public navigation">
        <Link href="/">Gallerio</Link>
        <div>
          <Link href="/submit">Submit</Link>
          <Link href="/selected">Selected</Link>
        </div>
      </nav>
      <section className="public-section">
        <div className="public-title-block">
          <p>Gallery</p>
          <h1>Display-Eligible Works</h1>
          <p>This gallery is a public display area and is not final results.</p>
        </div>
        {works.length > 0 ? (
          <div className="public-photo-grid">
            {works.map((work) => (
              <PublicPhotoCard key={work.id} work={work} />
            ))}
          </div>
        ) : (
          <p className="public-empty">No public works are available yet.</p>
        )}
      </section>
    </main>
  );
}
