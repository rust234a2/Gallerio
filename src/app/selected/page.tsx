import Link from "next/link";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getSelectedWorks } from "@/lib/public-works";

export const dynamic = "force-dynamic";

export default async function SelectedPage() {
  const works = await getSelectedWorks();

  return (
    <main className="public-page">
      <nav className="public-nav" aria-label="公开页面导航">
        <Link href="/">Gallerio</Link>
        <div>
          <Link href="/submit">投稿</Link>
          <Link href="/gallery">公开画廊</Link>
        </div>
      </nav>
      <section className="public-section">
        <div className="public-title-block">
          <p>统一公示</p>
          <h1>入选作品</h1>
          <p>入选照片将在统一公布后展示在这里。</p>
        </div>
        {works.length > 0 ? (
          <div className="public-photo-grid">
            {works.map((work) => (
              <PublicPhotoCard key={work.id} work={work} />
            ))}
          </div>
        ) : (
          <p className="public-empty">暂时还没有公布入选作品。</p>
        )}
      </section>
    </main>
  );
}
