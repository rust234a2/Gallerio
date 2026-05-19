import { TRACK_LABELS, TRACKS } from "@/lib/tracks";
import { getRankingsByTrack } from "@/lib/work-service";

export default async function AdminRankingPage() {
  const rankings = await getRankingsByTrack();
  const hasRankedWorks = TRACKS.some((track) => (rankings[track]?.length ?? 0) > 0);

  return (
    <section className="admin-workbench">
      <header className="admin-page-header">
        <div>
          <p>管理员工作台</p>
          <h1>作品排名</h1>
        </div>
        <span>{hasRankedWorks ? "已评分作品" : "暂无评分"}</span>
      </header>

      {hasRankedWorks ? (
        TRACKS.map((track) => {
          const works = rankings[track] ?? [];
          if (works.length === 0) return null;

          return (
            <section className="admin-panel" key={track}>
              <h2>{TRACK_LABELS[track]}</h2>
              <table>
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>投稿编号</th>
                    <th>标题</th>
                    <th>作者</th>
                    <th>评分</th>
                  </tr>
                </thead>
                <tbody>
                  {works.map((work, index) => (
                    <tr key={work.id}>
                      <td>{index + 1}</td>
                      <td>{work.submissionCode}</td>
                      <td>{work.title}</td>
                      <td>{work.authorName}</td>
                      <td>{work.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          );
        })
      ) : (
        <p className="admin-empty">暂时还没有可用于排名的已评分作品。</p>
      )}
    </section>
  );
}
