// 점검 이력 목록
import { Suspense } from "react";
import Link from "next/link";
import { getInspections } from "@/lib/data";
import { formatDateTime } from "@/lib/labels";

export default function InspectionsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">점검 이력</h1>
      <Suspense fallback={<p className="text-zinc-500">불러오는 중...</p>}>
        <InspectionList />
      </Suspense>
    </div>
  );
}

async function InspectionList() {
  const inspections = await getInspections();

  if (inspections.length === 0) {
    return <p className="text-zinc-500">아직 점검 기록이 없습니다.</p>;
  }

  return (
    <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
      {inspections.map((ins) => (
        <li key={ins.id}>
          <Link
            href={`/inspections/${ins.id}`}
            className="flex items-center gap-4 p-4 hover:bg-zinc-50"
          >
            <div className="flex-1">
              <p className="font-medium">{ins.location}</p>
              <p className="text-sm text-zinc-500">
                {ins.inspector_name} · {formatDateTime(ins.inspected_at)}
              </p>
            </div>
            {ins.ng_count > 0 ? (
              <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-sm text-red-800">
                불량 {ins.ng_count}
              </span>
            ) : (
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-sm text-green-800">
                이상 없음
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
