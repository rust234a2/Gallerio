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
          <p>管理员工作台</p>
          <h1>作品评选</h1>
        </div>
        <span>
          第 {page} 页 · 本页 {works.length} 件作品
        </span>
      </header>

      <form className="admin-filters">
        <div className="field">
          <label htmlFor="query">搜索</label>
          <input id="query" name="query" placeholder="标题、作者或编号" defaultValue={params.query || ""} />
        </div>
        <div className="field">
          <label htmlFor="track">赛道</label>
          <select id="track" name="track" defaultValue={params.track || ""}>
            <option value="">全部赛道</option>
            {TRACKS.map((track) => (
              <option key={track} value={track}>
                {TRACK_LABELS[track]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="scoreStatus">评分状态</label>
          <select id="scoreStatus" name="scoreStatus" defaultValue={params.scoreStatus || ""}>
            <option value="">全部评分</option>
            <option value="unscored">未评分</option>
            <option value="scored">已评分</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="homepage">首页展示</label>
          <select id="homepage" name="homepage" defaultValue={params.homepage || ""}>
            <option value="">不限</option>
            <option value="true">展示</option>
            <option value="false">隐藏</option>
          </select>
        </div>
        <button className="button" type="submit">
          筛选
        </button>
      </form>

      <div className="admin-work-grid">
        <div className="admin-list" aria-label="作品列表">
          {works.length > 0 ? (
            works.map((work) => (
              <WorkCard key={work.id} href={buildWorkHref(params, work.id)} isActive={selectedWork?.id === work.id} work={work} />
            ))
          ) : (
            <p className="admin-empty">没有符合条件的作品。</p>
          )}
        </div>
        {selectedWork ? <WorkEditor work={selectedWork} /> : <p className="admin-empty">请选择一件作品进行评审。</p>}
      </div>
      <nav className="admin-pagination" aria-label="作品分页">
        {hasPreviousPage ? (
          <a className="button secondary" href={buildPageHref(params, page - 1)}>
            上一页
          </a>
        ) : (
          <span className="button secondary disabled" aria-disabled="true">
            上一页
          </span>
        )}
        <span>每页最多显示 {limit} 件作品</span>
        {hasNextPage ? (
          <a className="button secondary" href={buildPageHref(params, page + 1)}>
            下一页
          </a>
        ) : (
          <span className="button secondary disabled" aria-disabled="true">
            下一页
          </span>
        )}
      </nav>
    </section>
  );
}
