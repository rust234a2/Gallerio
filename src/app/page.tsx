import Link from "next/link";
import { Camera, Images, Send, Sparkles } from "lucide-react";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getRandomHomepageWorks } from "@/lib/public-works";

export const dynamic = "force-dynamic";

function PublicNav() {
  return (
    <nav className="public-nav" aria-label="公开页面导航">
      <Link href="/">Gallerio</Link>
      <div>
        <Link href="/submit">投稿</Link>
        <Link href="/gallery">公开画廊</Link>
        <Link href="/selected">入选公布</Link>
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
          <p>摄影比赛</p>
          <h1>提交你最想被看见的那一张照片。</h1>
          <div className="public-actions">
            <Link className="button" href="/submit">
              <Send size={18} /> 提交作品
            </Link>
            <Link className="button secondary" href="/gallery">
              <Images size={18} /> 查看画廊
            </Link>
            <Link className="button secondary" href="/selected">
              <Sparkles size={18} /> 入选作品
            </Link>
          </div>
        </div>
        <Camera aria-hidden="true" size={96} strokeWidth={1.25} />
      </section>
      <section className="public-section">
        <div className="public-section-heading">
          <h2>随机展示</h2>
          <Link href="/gallery">查看全部</Link>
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
