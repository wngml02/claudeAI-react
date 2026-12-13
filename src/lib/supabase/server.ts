// 서버 전용 Supabase 클라이언트
// - Express에서 DB 커넥션 모듈(db.js)을 만들어 두고 import 해서 쓰던 것과 같은 역할입니다.
// - "server-only"를 import 하면, 실수로 이 파일을 브라우저 코드(Client Component)에서
//   import 했을 때 빌드 에러가 나서 service_role 키 유출을 막아줍니다.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// 처음 호출될 때 클라이언트를 만듭니다(지연 생성).
// import 시점에 바로 만들면 .env.local 이 없는 환경에서 `next build` 자체가 실패하기 때문입니다.
export function getSupabase(): SupabaseClient {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      ".env.local 에 NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 를 설정하세요."
    );
  }

  client = createClient(url, serviceRoleKey, {
    // 로그인 세션을 쓰지 않는 서버용 클라이언트이므로 세션 저장/갱신을 끕니다.
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
