"use server";
// 점검 제출 Server Action
// - Express의 POST 라우트 핸들러(app.post("/inspections", ...))와 같은 역할입니다.
// - 브라우저가 보낸 값은 믿지 않고, 점검 항목 목록은 서버에서 다시 읽어 검증합니다.
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase/server";
import { getActiveItems } from "@/lib/data";
import type { ResultStatus } from "@/lib/types";

export type SubmitState = { error: string } | null;

const STATUSES: ResultStatus[] = ["ok", "ng", "na"];

function text(formData: FormData, key: string, max = 500) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function submitInspection(
  _prev: SubmitState,
  formData: FormData
): Promise<SubmitState> {
  const inspector_name = text(formData, "inspector_name", 50);
  const location = text(formData, "location", 100);
  const note = text(formData, "note", 2000) || null;

  if (!inspector_name) return { error: "점검자 이름을 입력하세요." };
  if (!location) return { error: "점검 장소를 입력하세요." };

  const items = await getActiveItems();
  if (items.length === 0) return { error: "등록된 점검 항목이 없습니다." };

  const results = [];
  for (const item of items) {
    const status = formData.get(`status_${item.id}`) as ResultStatus | null;
    if (!status || !STATUSES.includes(status)) {
      return { error: `모든 항목을 선택하세요. (미선택: ${item.title})` };
    }
    results.push({
      item_id: item.id,
      status,
      comment: text(formData, `comment_${item.id}`, 500) || null,
    });
  }

  const supabase = getSupabase();
  const { data: inspection, error } = await supabase
    .from("inspections")
    .insert({ inspector_name, location, note })
    .select("id")
    .single();
  if (error) return { error: `저장 실패: ${error.message}` };

  const { error: resultError } = await supabase
    .from("inspection_results")
    .insert(results.map((r) => ({ ...r, inspection_id: inspection.id })));
  if (resultError) {
    // 트랜잭션이 없으므로, 결과 저장에 실패하면 방금 만든 점검을 지워 반쪽 데이터가 남지 않게 합니다.
    await supabase.from("inspections").delete().eq("id", inspection.id);
    return { error: `저장 실패: ${resultError.message}` };
  }

  revalidatePath("/inspections");
  redirect(`/inspections/${inspection.id}`);
}
