// DB 조회 함수 모음 (Express의 "repository/service" 계층과 비슷한 역할)
// - 모두 매 요청마다 최신 데이터를 읽습니다. 그래서 이 함수들을 쓰는 컴포넌트는
//   반드시 <Suspense> 안에 두어야 합니다 (next.config.ts 의 cacheComponents 규칙).
import "server-only";
import { connection } from "next/server";
import { getSupabase } from "./supabase/server";
import type { ChecklistItem, Inspection, InspectionResult } from "./types";

export async function getActiveItems(): Promise<ChecklistItem[]> {
  await connection();
  const { data, error } = await getSupabase()
    .from("checklist_items")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("id");
  if (error) throw new Error(`점검 항목 조회 실패: ${error.message}`);
  return data;
}

export async function getAllItems(): Promise<ChecklistItem[]> {
  await connection();
  const { data, error } = await getSupabase()
    .from("checklist_items")
    .select("*")
    .order("is_active", { ascending: false })
    .order("sort_order")
    .order("id");
  if (error) throw new Error(`점검 항목 조회 실패: ${error.message}`);
  return data;
}

export type InspectionSummary = Inspection & { ng_count: number; total: number };

export async function getInspections(limit = 50): Promise<InspectionSummary[]> {
  await connection();
  const { data, error } = await getSupabase()
    .from("inspections")
    .select("*, inspection_results(status)")
    .order("inspected_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`점검 이력 조회 실패: ${error.message}`);

  return data.map(({ inspection_results, ...rest }) => {
    const results = (inspection_results ?? []) as { status: string }[];
    return {
      ...(rest as Inspection),
      total: results.length,
      ng_count: results.filter((r) => r.status === "ng").length,
    };
  });
}

export type InspectionDetail = Inspection & {
  results: (InspectionResult & {
    item: Pick<ChecklistItem, "category" | "title" | "sort_order">;
  })[];
};

export async function getInspection(id: number): Promise<InspectionDetail | null> {
  await connection();
  const { data, error } = await getSupabase()
    .from("inspections")
    .select("*, results:inspection_results(*, item:checklist_items(category, title, sort_order))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`점검 상세 조회 실패: ${error.message}`);
  if (!data) return null;

  const detail = data as InspectionDetail;
  detail.results.sort((a, b) => a.item.sort_order - b.item.sort_order);
  return detail;
}
