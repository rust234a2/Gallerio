import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gallerio 摄影比赛",
  description: "摄影比赛投稿、公开展示与管理员评选平台"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
