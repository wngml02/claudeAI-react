"use server";
// 관리자 Server Actions
// - Server Action은 화면 없이 직접 POST로도 호출될 수 있으므로, 모든 함수 첫 줄에서 requireAdmin() 으로 권한을 확인합니다.
import { cookies } from "next/headers";
import { refresh, revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase/server";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_SECONDS,
  adminToken,
  checkPassword,
  requireAdmin,
} from "@/lib/admin-auth";

export type LoginState = { error: string } | null;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = formData.get("password");
  if (typeof password !== "string" || !checkPassword(password)) {
    return { error: "비밀번호가 올바르지 않습니다." };
  }
  (await cookies()).set(ADMIN_COOKIE, adminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  return null; // 쿠키가 바뀌면 Next.js가 현재 페이지를 다시 그려 관리 화면이 나타납니다.
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
}

function readItemFields(formData: FormData) {
  const str = (k: string, max: number) => {
    const v = formData.get(k);
    return typeof v === "string" ? v.trim().slice(0, max) : "";
  };
  const sort = Number(formData.get("sort_order"));
  return {
    category: str("category", 30) || "일반",
    title: str("title", 200),
    description: str("description", 1000) || null,
    sort_order: Number.isFinite(sort) ? Math.trunc(sort) : 0,
  };
}

function readId(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new Error("잘못된 항목 ID");
  return id;
}

async function afterItemChange() {
  revalidatePath("/");
  refresh();
}

export async function addItem(formData: FormData) {
  await requireAdmin();
  const fields = readItemFields(formData);
  if (!fields.title) throw new Error("항목 내용을 입력하세요.");

  const { error } = await getSupabase().from("checklist_items").insert(fields);
  if (error) throw new Error(`추가 실패: ${error.message}`);
  await afterItemChange();
}

export async function updateItem(formData: FormData) {
  await requireAdmin();
  const id = readId(formData);
  const fields = readItemFields(formData);
  if (!fields.title) throw new Error("항목 내용을 입력하세요.");

  const { error } = await getSupabase().from("checklist_items").update(fields).eq("id", id);
  if (error) throw new Error(`수정 실패: ${error.message}`);
  await afterItemChange();
}

// 삭제 대신 비활성화: 과거 점검 기록이 이 항목을 참조하고 있기 때문입니다.
export async function setItemActive(formData: FormData) {
  await requireAdmin();
  const id = readId(formData);
  const active = formData.get("active") === "true";

  const { error } = await getSupabase()
    .from("checklist_items")
    .update({ is_active: active })
    .eq("id", id);
  if (error) throw new Error(`변경 실패: ${error.message}`);
  await afterItemChange();
}
