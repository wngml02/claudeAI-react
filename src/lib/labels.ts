// 서버/브라우저 양쪽에서 쓰는 표시용 상수 (비밀 정보 없음)
import type { ResultStatus } from "./types";

export const STATUS_OPTIONS: { value: ResultStatus; label: string; className: string }[] = [
  { value: "ok", label: "양호", className: "bg-green-100 text-green-800" },
  { value: "ng", label: "불량", className: "bg-red-100 text-red-800" },
  { value: "na", label: "해당없음", className: "bg-zinc-100 text-zinc-600" },
];

export function statusLabel(status: ResultStatus) {
  return STATUS_OPTIONS.find((o) => o.value === status) ?? STATUS_OPTIONS[2];
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    dateStyle: "medium",
    timeStyle: "short",
  });
}
