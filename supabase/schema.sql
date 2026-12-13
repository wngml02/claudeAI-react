-- 안전 체크리스트 DB 스키마
-- 사용법: Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여넣고 Run 하세요.
-- (여러 번 실행해도 안전하도록 IF NOT EXISTS 를 사용했습니다.)

-- 1) 점검 항목 (관리자가 /admin 에서 관리)
create table if not exists checklist_items (
  id          bigint generated always as identity primary key,
  category    text        not null default '일반',   -- 예: 전기, 소방, 작업장
  title       text        not null,                   -- 예: "소화기 압력 게이지가 정상 범위인가?"
  description text,
  sort_order  int         not null default 0,
  is_active   boolean     not null default true,      -- 삭제 대신 비활성화 (과거 기록 보존)
  created_at  timestamptz not null default now()
);

-- 2) 점검 1회 (누가, 어디서, 언제)
create table if not exists inspections (
  id             bigint generated always as identity primary key,
  inspector_name text        not null,
  location       text        not null,
  note           text,
  inspected_at   timestamptz not null default now()
);

-- 3) 점검별 항목 결과
create table if not exists inspection_results (
  id            bigint generated always as identity primary key,
  inspection_id bigint not null references inspections(id) on delete cascade,
  item_id       bigint not null references checklist_items(id),
  status        text   not null check (status in ('ok', 'ng', 'na')),  -- 양호 / 불량 / 해당없음
  comment       text,
  unique (inspection_id, item_id)
);

create index if not exists inspection_results_inspection_id_idx
  on inspection_results (inspection_id);

-- RLS 켜기: 정책을 만들지 않으면 anon 키로는 아무것도 읽고 쓸 수 없습니다.
-- 우리 앱은 서버에서 service_role 키로만 접근하므로(RLS 우회) 이대로 두면 가장 안전합니다.
alter table checklist_items    enable row level security;
alter table inspections        enable row level security;
alter table inspection_results enable row level security;

-- 서버 키(service_role)에 테이블 접근 권한 부여
-- 최근 Supabase 프로젝트는 SQL로 만든 테이블에 권한을 자동으로 주지 않아
-- "permission denied for table ..." 에러가 납니다. anon(공개 키)에는 주지 않습니다.
grant usage on schema public to service_role;
grant select, insert, update, delete
  on checklist_items, inspections, inspection_results
  to service_role;

-- 예시 점검 항목 (테이블이 비어 있을 때만 넣음)
insert into checklist_items (category, title, sort_order)
select * from (values
  ('소방', '소화기가 지정 위치에 있고 압력 게이지가 정상 범위인가?', 10),
  ('소방', '비상구 및 피난 통로에 적치물이 없는가?', 20),
  ('전기', '배전반 문이 닫혀 있고 경고 표지가 부착되어 있는가?', 30),
  ('전기', '멀티탭 문어발 연결이나 손상된 전선이 없는가?', 40),
  ('작업장', '작업자가 안전모 등 보호구를 착용했는가?', 50),
  ('작업장', '바닥에 미끄럼·걸림 위험 요소가 없는가?', 60)
) as v(category, title, sort_order)
where not exists (select 1 from checklist_items);
