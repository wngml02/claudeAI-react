# 안전 체크리스트

현장 안전 점검을 웹에서 기록하고 이력을 확인하는 앱입니다.
점검자는 항목별로 양호 / 불량 / 해당없음을 선택해 제출하고, 관리자는 점검 항목을 관리합니다.

**배포 주소:** https://claude-ai-react-939m.vercel.app/

## 주요 기능

| 화면 | 주소 | 설명 |
|---|---|---|
| 점검 입력 | `/` | 점검자·장소 입력, 항목별 상태 선택과 비고 작성 후 제출 |
| 점검 이력 | `/inspections` | 지난 점검 목록과 불량 건수 |
| 점검 상세 | `/inspections/[id]` | 한 번의 점검 결과 전체 |
| 관리자 | `/admin` | 비밀번호 로그인 후 점검 항목 추가·수정·비활성화 |

점검 항목은 삭제하지 않고 **비활성화**합니다. 지난 점검 기록이 그 항목을 계속 참조하기 때문입니다.

## 기술 스택

- [Next.js](https://nextjs.org) 16 (App Router, Server Actions, Cache Components)
- React 19, TypeScript
- Tailwind CSS 4
- [Supabase](https://supabase.com) (PostgreSQL)

## 시작하기

### 1. 준비물

- Node.js 20.9 이상
- Supabase 계정 (무료)

### 2. 설치

```bash
git clone https://github.com/wngml02/claudeAI-react.git
cd claudeAI-react
npm install
```

### 3. Supabase 프로젝트 만들기

1. [supabase.com](https://supabase.com)에서 **New project**를 만듭니다. Region은 `Northeast Asia (Seoul)`을 권장합니다.
2. 왼쪽 메뉴의 **SQL Editor**에 [`supabase/schema.sql`](supabase/schema.sql) 전체를 붙여넣고 **Run**을 누릅니다.
   - 테이블 3개와 예시 점검 항목 6개가 만들어집니다.
   - 여러 번 실행해도 안전합니다.

### 4. 환경 변수 설정

`.env.example`을 복사해 `.env.local`을 만들고 값을 채웁니다.

```bash
cp .env.example .env.local
```

| 변수 | 값을 찾는 곳 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings > Data API 의 Project URL. `https://xxxx.supabase.co` 형태이며 끝에 `/rest/v1/`를 붙이지 않습니다 |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings > API Keys 의 **Secret key**(`sb_secret_...`) 또는 Legacy `service_role` 키 |
| `ADMIN_PASSWORD` | 관리자 화면에서 쓸 비밀번호. 직접 정합니다 |

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY`는 DB 전체 권한을 가진 키입니다. 서버 코드에서만 쓰며, 절대 공개하거나 커밋하지 마세요. `.env.local`은 `.gitignore`에 포함되어 있습니다.

### 5. 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

## 프로젝트 구조

```
supabase/
  schema.sql              DB 테이블, 권한, 예시 데이터
src/
  app/
    page.tsx              점검 입력 화면
    inspection-form.tsx   점검 입력 폼 (클라이언트 컴포넌트)
    actions.ts            점검 제출 Server Action
    inspections/          점검 이력·상세 화면
    admin/                관리자 화면, 로그인, 항목 관리 Server Action
  lib/
    supabase/server.ts    서버 전용 Supabase 클라이언트
    data.ts               DB 조회 함수
    admin-auth.ts         관리자 임시 인증 (쿠키)
    types.ts              DB 테이블 타입
    labels.ts             화면 표시용 문구
```

## 보안 구조

- 브라우저는 DB에 직접 접근하지 않습니다. 모든 조회와 저장은 서버에서 `service_role` 키로 처리합니다.
- 모든 테이블에 RLS를 켜 두었고, 공개 키(anon)에는 권한을 주지 않았습니다.
- 관리자용 Server Action은 매번 로그인 여부를 다시 확인합니다. 화면을 거치지 않은 직접 요청도 막기 위해서입니다.
- 점검을 제출하면 서버가 항목 목록을 DB에서 다시 읽어 검증합니다.

## 배포

[Vercel](https://vercel.com)에 GitHub 저장소를 연결해 배포합니다. `main` 브랜치에 push하면 자동으로 다시 배포됩니다.

- Vercel 프로젝트의 **Settings → Environment Variables**에 위 환경 변수 3개를 등록해야 합니다.
- 환경 변수를 바꾼 뒤에는 **Deployments**에서 **Redeploy**를 눌러야 적용됩니다.
- Supabase 무료 프로젝트는 7일간 사용이 없으면 일시정지됩니다. 대시보드에서 **Restore project**로 다시 켤 수 있습니다.

## 문제 해결

| 에러 | 원인과 해결 |
|---|---|
| `.env.local 에 ... 를 설정하세요` | 변수 이름을 확인하세요. `.env.local`을 고친 뒤에는 `npm run dev`를 껐다가 다시 켜야 적용됩니다 |
| `Invalid path specified in request URL` | Supabase URL 끝에 `/rest/v1/`가 붙어 있으면 지우세요 |
| `permission denied for table ...` | `schema.sql`의 `grant` 구문을 실행하지 않은 경우입니다. 최근 Supabase 프로젝트는 테이블 권한을 자동으로 주지 않습니다 |
| `relation "checklist_items" does not exist` | `schema.sql`을 아직 실행하지 않은 경우입니다 |

## 앞으로 할 일

- 관리자 인증을 Supabase Auth 같은 정식 로그인으로 교체 (현재는 비밀번호 하나로 로그인하는 임시 방식)
- 점검 결과 저장을 DB 트랜잭션(RPC)으로 처리
