// 관리자: 점검 항목 관리
// - 쿠키(로그인 여부)와 DB는 요청 시점 데이터이므로 <Suspense> 안에서 읽습니다.
import { Suspense } from "react";
import { getAllItems } from "@/lib/data";
import { isAdmin } from "@/lib/admin-auth";
import type { ChecklistItem } from "@/lib/types";
import { LoginForm } from "./login-form";
import { addItem, logout, setItemActive, updateItem } from "./actions";

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">점검 항목 관리</h1>
      <Suspense fallback={<p className="text-zinc-500">불러오는 중...</p>}>
        <AdminContent />
      </Suspense>
    </div>
  );
}

async function AdminContent() {
  if (!(await isAdmin())) return <LoginForm />;

  const items = await getAllItems();

  return (
    <>
      <form action={logout} className="-mt-4">
        <button type="submit" className="text-sm text-zinc-500 underline hover:text-zinc-900">
          로그아웃
        </button>
      </form>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">새 항목 추가</h2>
        <form action={addItem} className="flex flex-col gap-3">
          <ItemFields />
          <button type="submit" className="btn-primary self-start">
            추가
          </button>
        </form>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">등록된 항목 ({items.length})</h2>
        {items.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
      </section>
    </>
  );
}

function ItemFields({ item }: { item?: ChecklistItem }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[8rem_1fr_5rem]">
      <input
        name="category"
        defaultValue={item?.category ?? ""}
        placeholder="분류 (예: 소방)"
        maxLength={30}
        className="input text-sm"
        aria-label="분류"
      />
      <input
        name="title"
        defaultValue={item?.title ?? ""}
        placeholder="점검 내용"
        required
        maxLength={200}
        className="input text-sm"
        aria-label="점검 내용"
      />
      <input
        name="sort_order"
        type="number"
        defaultValue={item?.sort_order ?? 0}
        className="input text-sm"
        aria-label="정렬 순서"
        title="정렬 순서 (작을수록 위)"
      />
      <input
        name="description"
        defaultValue={item?.description ?? ""}
        placeholder="설명 (선택)"
        maxLength={1000}
        className="input text-sm sm:col-span-3"
        aria-label="설명"
      />
    </div>
  );
}

function ItemRow({ item }: { item: ChecklistItem }) {
  return (
    <div
      className={`rounded-lg border border-zinc-200 p-4 ${item.is_active ? "bg-white" : "bg-zinc-100 opacity-70"}`}
    >
      <form action={updateItem} className="flex flex-col gap-2">
        <input type="hidden" name="id" value={item.id} />
        <ItemFields item={item} />
        <div className="flex items-center gap-2">
          <button type="submit" className="btn-secondary">
            저장
          </button>
          {!item.is_active && <span className="text-sm text-zinc-500">비활성 (점검 화면에 안 보임)</span>}
        </div>
      </form>
      <form action={setItemActive} className="mt-2">
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="active" value={String(!item.is_active)} />
        <button type="submit" className="text-sm text-zinc-500 underline hover:text-zinc-900">
          {item.is_active ? "비활성화" : "다시 활성화"}
        </button>
      </form>
    </div>
  );
}
