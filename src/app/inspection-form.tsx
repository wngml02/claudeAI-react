"use client";
// 점검 입력 폼 (브라우저에서 동작)
// - 항목 목록은 서버(page.tsx)에서 읽어 props로 받습니다.
// - useActionState: 제출 중 상태(pending)와 서버가 돌려준 에러 메시지를 관리합니다.
import { useActionState } from "react";
import { submitInspection, type SubmitState } from "./actions";
import { STATUS_OPTIONS } from "@/lib/labels";
import type { ChecklistItem } from "@/lib/types";

export function InspectionForm({ items }: { items: ChecklistItem[] }) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    submitInspection,
    null
  );

  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-6 text-center text-zinc-500">
        등록된 점검 항목이 없습니다. 관리자 페이지에서 항목을 추가하세요.
      </p>
    );
  }

  // 카테고리별로 묶기
  const groups = new Map<string, ChecklistItem[]>();
  for (const item of items) {
    groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium">
          점검자
          <input name="inspector_name" required maxLength={50} className="input" placeholder="홍길동" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          점검 장소
          <input name="location" required maxLength={100} className="input" placeholder="본관 2층" />
        </label>
      </div>

      {[...groups].map(([category, groupItems]) => (
        <fieldset key={category} className="rounded-lg border border-zinc-200 bg-white">
          <legend className="ml-3 px-1 text-sm font-semibold text-zinc-700">{category}</legend>
          <ul className="divide-y divide-zinc-100">
            {groupItems.map((item) => (
              <li key={item.id} className="flex flex-col gap-2 p-4">
                <p className="font-medium">{item.title}</p>
                {item.description && <p className="text-sm text-zinc-500">{item.description}</p>}
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className="cursor-pointer rounded-full border border-zinc-300 px-3 py-1 text-sm has-[:checked]:border-transparent has-[:checked]:bg-zinc-900 has-[:checked]:text-white"
                    >
                      <input
                        type="radio"
                        name={`status_${item.id}`}
                        value={opt.value}
                        required
                        className="sr-only"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
                <input
                  name={`comment_${item.id}`}
                  maxLength={500}
                  className="input text-sm"
                  placeholder="비고 (불량 시 내용 기록)"
                />
              </li>
            ))}
          </ul>
        </fieldset>
      ))}

      <label className="flex flex-col gap-1 text-sm font-medium">
        전체 메모
        <textarea name="note" rows={3} maxLength={2000} className="input" />
      </label>

      {state?.error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "저장 중..." : "점검 결과 제출"}
      </button>
    </form>
  );
}
