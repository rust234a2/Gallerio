import Link from "next/link";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getGalleryWorks } from "@/lib/public-works";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const works = await getGalleryWorks();

  return (
    <main className="public-page">
      <nav className="public-nav" aria-label="公开页面导航">
        <Link href="/">Gallerio</Link>
        <div>
          <Link href="/submit">投稿</Link>
          <Link href="/selected">入选公布</Link>
        </div>
      </nav>
      <section className="public-section">
        <div className="public-title-block">
          <p>公开画廊</p>
          <h1>可公开展示作品</h1>
          <p>这里用于展示比赛投稿氛围，不代表最终入选结果。</p>
        </div>
        {works.length > 0 ? (
          <div className="public-photo-grid">
            {works.map((work) => (
              <PublicPhotoCard key={work.id} work={work} />
            ))}
          </div>
        ) : (
          <p className="public-empty">暂时还没有可公开展示的作品。</p>
        )}
      </section>
    </main>
  );
}
