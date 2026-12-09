# T10 저장소 검증 (2026-12-08 20:41 KST)

- 저장소: https://github.com/pgkim42/upfall-clinic-finder (gh 활성 계정 pgkim42)
- `gh repo view pgkim42/upfall-clinic-finder --json visibility` → PRIVATE
- 첫 커밋 [이전 SHA 생략] (299 paths)
- 커밋 전 검사: 추적 대상 .env 파일은 .env.example 만; 비밀값 패턴(gh?_, sk-, vercel_, AKIA, PRIVATE KEY) grep 0건; 2MB 연구용 woff2는 .gitignore 처리
- GitHub Actions CI: conclusion success (install, typecheck, lint, test, build 모두 통과). 제출 커밋의 CI 실행 결과는 저장소 Actions 탭에서 확인할 수 있다
- 참고: actions v4가 Node 20 대상이라 Node 24로 강제 실행된다는 경고 1건(동작 영향 없음)

## 과거 공개 전환 확인

- 공개 전 `git log -p --all` 전체에서 토큰 패턴(gh?_, sk-, vercel_, AKIA, PRIVATE KEY, VERCEL_OIDC_TOKEN) 검사 0건, 추적되는 env 파일은 `.env.example` 하나
- `gh repo edit pgkim42/upfall-clinic-finder --visibility public` → `gh repo view --json visibility` = PUBLIC, 로그인 없는 `curl https://github.com/pgkim42/upfall-clinic-finder` → 200

## 현재 상태 (2026-12-10 KST)

- `gh repo view pgkim42/upfall-clinic-finder --json visibility` 결과는 `PRIVATE`입니다. 지원자 결정에 따라 비공개를 유지합니다.
- GitHub 열람에는 권한이 필요합니다. [운영 사이트](https://upfall-clinic-finder-ebon.vercel.app/)는 별도 권한 없이 접속할 수 있습니다.
