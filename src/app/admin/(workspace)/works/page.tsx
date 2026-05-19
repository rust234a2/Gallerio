import { WorkCard } from "@/components/admin/work-card";
import { WorkEditor } from "@/components/admin/work-editor";
import { TRACK_LABELS, TRACKS } from "@/lib/tracks";
import { getAdminWorksPage, type AdminWorkFilters } from "@/lib/work-service";

type AdminWorksSearchParams = AdminWorkFilters & {
  work?: string;
};

function buildWorkHref(params: AdminWorksSearchParams, workId: string) {
  const nextParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "work") {
      nextParams.set(key, String(value));
    }
  }

  nextParams.set("work", workId);
  return `/admin/works?${nextParams.toString()}`;
}

function buildPageHref(params: AdminWorksSearchParams, page: number) {
  const nextParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "work" && key !== "page") {
      nextParams.set(key, String(value));
    }
  }

  if (page > 1) {
    nextParams.set("page", String(page));
  }

  return `/admin/works${nextParams.size > 0 ? `?${nextParams.toString()}` : ""}`;
}

export default async function AdminWorksPage({ searchParams }: { searchParams: Promise<AdminWorksSearchParams> }) {
  const params = await searchParams;
  const { hasNextPage, hasPreviousPage, limit, page, works } = await getAdminWorksPage(params);
  const selectedWork = works.find((work) => work.id === params.work) ?? works[0] ?? null;

  return (
    <section className="admin-workbench">
      <header className="admin-page-header">
        <div>
          <p>Administrator workspace</p>
          <h1>Work evaluation</h1>
        </div>
        <span>
          Page {page} - {works.length} works
        </span>
      </header>

      <form className="admin-filters">
        <div className="field">
          <label htmlFor="query">Search</label>
          <input id="query" name="query" placeholder="Title, author, or code" defaultValue={params.query || ""} />
        </div>
        <div className="field">
          <label htmlFor="track">Track</label>
          <select id="track" name="track" defaultValue={params.track || ""}>
            <option value="">All tracks</option>
            {TRACKS.map((track) => (
              <option key={track} value={track}>
                {TRACK_LABELS[track]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="scoreStatus">Score status</label>
          <select id="scoreStatus" name="scoreStatus" defaultValue={params.scoreStatus || ""}>
            <option value="">All scores</option>
            <option value="unscored">Unscored</option>
            <option value="scored">Scored</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="homepage">Homepage</label>
          <select id="homepage" name="homepage" defaultValue={params.homepage || ""}>
            <option value="">Any</option>
            <option value="true">Visible</option>
            <option value="false">Hidden</option>
          </select>
        </div>
        <button className="button" type="submit">
          Filter
        </button>
      </form>

      <div className="admin-work-grid">
        <div className="admin-list" aria-label="Works">
          {works.length > 0 ? (
            works.map((work) => (
              <WorkCard key={work.id} href={buildWorkHref(params, work.id)} isActive={selectedWork?.id === work.id} work={work} />
            ))
          ) : (
            <p className="admin-empty">No works match these filters.</p>
          )}
        </div>
        {selectedWork ? <WorkEditor work={selectedWork} /> : <p className="admin-empty">Select a work to evaluate.</p>}
      </div>
      <nav className="admin-pagination" aria-label="Works pagination">
        {hasPreviousPage ? (
          <a className="button secondary" href={buildPageHref(params, page - 1)}>
            Previous page
          </a>
        ) : (
          <span className="button secondary disabled" aria-disabled="true">
            Previous page
          </span>
        )}
        <span>Showing up to {limit} works per page</span>
        {hasNextPage ? (
          <a className="button secondary" href={buildPageHref(params, page + 1)}>
            Next page
          </a>
        ) : (
          <span className="button secondary disabled" aria-disabled="true">
            Next page
          </span>
        )}
      </nav>
    </section>
  );
}
