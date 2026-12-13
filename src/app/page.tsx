// 메인: 점검 입력 화면
// - 제목 등 고정 부분은 미리 만들어 두고(정적 셸), DB에서 읽는 항목 목록만 <Suspense> 안에서 요청 시 읽습니다.
import { Suspense } from "react";
import { getActiveItems } from "@/lib/data";
import { InspectionForm } from "./inspection-form";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">안전 점검</h1>
        <p className="mt-1 text-sm text-zinc-500">각 항목의 상태를 선택하고 제출하세요.</p>
      </div>
      <Suspense fallback={<p className="text-zinc-500">점검 항목을 불러오는 중...</p>}>
        <ChecklistSection />
      </Suspense>
    </div>
  );
}

async function ChecklistSection() {
  const items = await getActiveItems();
  return <InspectionForm items={items} />;
}
