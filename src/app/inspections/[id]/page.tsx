// 점검 상세
// - params(주소의 [id])는 요청 시점에만 알 수 있으므로, 읽는 부분 전체를 <Suspense> 안에 둡니다.
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getInspection } from "@/lib/data";
import { formatDateTime, statusLabel } from "@/lib/labels";

export default function InspectionDetailPage({ params }: PageProps<"/inspections/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/inspections" className="text-sm text-zinc-500 hover:text-zinc-900">
        ← 점검 이력
      </Link>
      <Suspense fallback={<p className="text-zinc-500">불러오는 중...</p>}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}

async function Detail({ params }: Pick<PageProps<"/inspections/[id]">, "params">) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const inspection = await getInspection(numericId);
  if (!inspection) notFound();

  const ngCount = inspection.results.filter((r) => r.status === "ng").length;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">{inspection.location}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {inspection.inspector_name} · {formatDateTime(inspection.inspected_at)}
        </p>
        <p className={`mt-3 text-sm font-medium ${ngCount ? "text-red-700" : "text-green-700"}`}>
          {ngCount ? `불량 ${ngCount}건 발견` : "모든 항목 이상 없음"}
        </p>
      </div>

      <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
        {inspection.results.map((r) => {
          const s = statusLabel(r.status);
          return (
            <li key={r.id} className="flex items-start gap-3 p-4">
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm ${s.className}`}>
                {s.label}
              </span>
              <div>
                <p>
                  <span className="mr-2 text-xs text-zinc-400">{r.item.category}</span>
                  {r.item.title}
                </p>
                {r.comment && <p className="mt-1 text-sm text-zinc-600">{r.comment}</p>}
              </div>
            </li>
          );
        })}
      </ul>

      {inspection.note && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4">
          <p className="text-sm font-medium text-zinc-500">전체 메모</p>
          <p className="mt-1 whitespace-pre-wrap">{inspection.note}</p>
        </div>
      )}
    </>
  );
}
