# T1 setup 검증 (2026-12-08 19:27 KST)

```
$ shasum -a 256 data/clinics.json data/cases.json
cb1afa15d407e00df17e9dd49999ccaa667cdcb7652f40b997086e1086233c20  data/clinics.json
ccf50da680494b0568ab521fdf22a8b9524c75b165a40367bc9893e8158cf0d2  data/cases.json
(이동 전 루트 값: clinics cb1afa15..., cases ccf50da6... 동일)
$ ls data assignment
assignment:
DATA_GUIDE.md
assignment.md
assignment.pdf

data:
cases.json
clinics.json
$ node -v; pnpm -v
v24.22.3
11.1.2
$ pnpm typecheck && pnpm lint && pnpm build  => 모두 성공 (아래 build 라우트 표)
```

- 검증 중 수정: typecheck 스크립트를 `next typegen && tsc --noEmit` 으로 변경(Next 16 전역 타입 LayoutProps는 typegen이 생성), vitest.config.ts → vitest.config.mts(Vite ESM 경고 제거).
