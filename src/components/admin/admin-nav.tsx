import Link from "next/link";
import { Download, Images, LogOut, Star, Trophy } from "lucide-react";

export function AdminNav() {
  return (
    <nav className="admin-nav" aria-label="管理员导航">
      <strong className="admin-brand">Gallerio</strong>
      <Link href="/admin/works">
        <Images size={18} aria-hidden="true" />
        作品评选
      </Link>
      <Link href="/admin/works?starred=true">
        <Star size={18} aria-hidden="true" />
        标星作品
      </Link>
      <Link href="/admin/ranking">
        <Trophy size={18} aria-hidden="true" />
        排名
      </Link>
      <Link href="/admin/export">
        <Download size={18} aria-hidden="true" />
        导出
      </Link>
      <form action="/admin/logout" method="post">
        <button className="button secondary admin-logout" type="submit">
          <LogOut size={16} aria-hidden="true" />
          退出登录
        </button>
      </form>
    </nav>
  );
}
