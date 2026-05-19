import { TRACK_LABELS, TRACKS } from "@/lib/tracks";
import { getRankingsByTrack } from "@/lib/work-service";

export default async function AdminRankingPage() {
  const rankings = await getRankingsByTrack();
  const hasRankedWorks = TRACKS.some((track) => (rankings[track]?.length ?? 0) > 0);

  return (
    <section className="admin-workbench">
      <header className="admin-page-header">
        <div>
          <p>Administrator workspace</p>
          <h1>Rankings</h1>
        </div>
        <span>{hasRankedWorks ? "Scored works" : "No scores"}</span>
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
                    <th>Rank</th>
                    <th>Submission code</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Score</th>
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
        <p className="admin-empty">No scored works are available for ranking yet.</p>
      )}
    </section>
  );
}
