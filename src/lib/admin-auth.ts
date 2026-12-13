// 관리자 임시 인증 (ADMIN_PASSWORD 하나로 로그인)
// - 로그인에 성공하면 비밀번호에서 만든 HMAC 토큰을 httpOnly 쿠키에 저장합니다.
// - 비밀번호 원문은 쿠키에 절대 넣지 않습니다.
// - 정식 로그인(Supabase Auth 등)을 붙이면 이 파일을 교체하면 됩니다.
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "admin_session";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8; // 8시간

function getPassword() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error(".env.local 에 ADMIN_PASSWORD 를 설정하세요.");
  return pw;
}

export function adminToken() {
  return createHmac("sha256", getPassword()).update("safety-checklist-admin").digest("hex");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: string) {
  // 길이 차이로 정보가 새지 않도록 양쪽을 해시한 뒤 비교
  const h = (s: string) => createHmac("sha256", "pw-compare").update(s).digest("hex");
  return safeEqual(h(input), h(getPassword()));
}

export async function isAdmin() {
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return !!value && safeEqual(value, adminToken());
}

// Server Action 맨 앞에서 호출: 화면을 거치지 않은 직접 POST 요청도 막습니다.
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("관리자 로그인이 필요합니다.");
}
