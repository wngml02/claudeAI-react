// supabase/schema.sql 의 테이블과 1:1로 맞춘 타입입니다.
// 테이블을 바꾸면 이 파일도 함께 수정하세요.

export type ChecklistItem = {
  id: number;
  category: string;
  title: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type Inspection = {
  id: number;
  inspector_name: string;
  location: string;
  note: string | null;
  inspected_at: string;
};

export type ResultStatus = "ok" | "ng" | "na"; // 양호 / 불량 / 해당없음

export type InspectionResult = {
  id: number;
  inspection_id: number;
  item_id: number;
  status: ResultStatus;
  comment: string | null;
};
