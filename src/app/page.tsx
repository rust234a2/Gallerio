import Link from "next/link";
import { Camera, Images, Send, Sparkles } from "lucide-react";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getRandomHomepageWorks } from "@/lib/public-works";

export const dynamic = "force-dynamic";

function PublicNav() {
  return (
    <nav className="public-nav" aria-label="Public navigation">
      <Link href="/">Gallerio</Link>
      <div>
        <Link href="/submit">Submit</Link>
        <Link href="/gallery">Gallery</Link>
        <Link href="/selected">Selected</Link>
      </div>
    </nav>
  );
}

export default async function HomePage() {
  const works = await getRandomHomepageWorks();

  return (
    <main className="public-page">
      <PublicNav />
      <section className="public-hero">
        <div>
          <p>Photography Contest</p>
          <h1>Share the frame that stayed with you.</h1>
          <div className="public-actions">
            <Link className="button" href="/submit">
              <Send size={18} /> Submit photos
            </Link>
            <Link className="button secondary" href="/gallery">
              <Images size={18} /> View gallery
            </Link>
            <Link className="button secondary" href="/selected">
              <Sparkles size={18} /> Selected works
            </Link>
          </div>
        </div>
        <Camera aria-hidden="true" size={96} strokeWidth={1.25} />
      </section>
      <section className="public-section">
        <div className="public-section-heading">
          <h2>On Display</h2>
          <Link href="/gallery">See all</Link>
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
