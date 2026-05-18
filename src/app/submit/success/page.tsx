import Link from "next/link";

export default async function SubmitSuccessPage({
  searchParams
}: {
  searchParams: Promise<{ codes?: string }>;
}) {
  const { codes } = await searchParams;
  const codeList = codes ? codes.split(",").filter(Boolean) : [];

  return (
    <main className="page">
      <h1>投稿成功</h1>
      <p>请保存投稿编号，后续沟通时可用于查询。</p>
      <ul>
        {codeList.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <Link className="button" href="/">
        返回首页
      </Link>
    </main>
  );
}
