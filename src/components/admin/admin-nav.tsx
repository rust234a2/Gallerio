import Link from "next/link";
import { Download, Images, LogOut, Star, Trophy } from "lucide-react";

export function AdminNav() {
  return (
    <nav className="admin-nav" aria-label="Administrator navigation">
      <strong className="admin-brand">Gallerio</strong>
      <Link href="/admin/works">
        <Images size={18} aria-hidden="true" />
        Works
      </Link>
      <Link href="/admin/works?starred=true">
        <Star size={18} aria-hidden="true" />
        Starred
      </Link>
      <Link href="/admin/ranking">
        <Trophy size={18} aria-hidden="true" />
        Ranking
      </Link>
      <Link href="/admin/export">
        <Download size={18} aria-hidden="true" />
        Export
      </Link>
      <form action="/admin/logout" method="post">
        <button className="button secondary admin-logout" type="submit">
          <LogOut size={16} aria-hidden="true" />
          Logout
        </button>
      </form>
    </nav>
  );
}
