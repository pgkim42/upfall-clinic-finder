# T11 Vercel 배포 기록

- 프로젝트: pgkim42s-projects/upfall-clinic-finder (Hobby), Git 연동: https://github.com/pgkim42/upfall-clinic-finder (main 푸시 → Production 자동 배포)
- 프로덕션 URL: https://upfall-clinic-finder-ebon.vercel.app (Vercel이 배정한 도메인. 계획에서 추정한 upfall-clinic-finder.vercel.app 이 아니었음)
- 리전: icn1 (vercel.json)
- 환경변수(Production): SITE_URL=https://upfall-clinic-finder-ebon.vercel.app, SITE_INDEXABLE=false (Preview: SITE_INDEXABLE=false). 비밀값 없음. vercel link 가 만든 .env.local(OIDC 토큰)은 .gitignore 대상이라 커밋되지 않음

## 배포 이력
```
  Age     Project                                    Deployment                                                              Status      Environment     Duration     Username     
  8m      pgkim42s-projects/upfall-clinic-finder     https://upfall-clinic-finder-kg83668gw-pgkim42s-projects.vercel.app     ● Ready     Production      22s          pgkim42      
  13m     pgkim42s-projects/upfall-clinic-finder     https://upfall-clinic-finder-6rsm693l4-pgkim42s-projects.vercel.app     ● Ready     Production      34s          pgkim42      
```
- 1차: [이전 SHA 생략] 를 깨끗한 worktree 에서 `vercel deploy --prod` (이때 SITE_URL 추정값이 실제 도메인과 달라 sitemap 이 잘못된 도메인을 가리킴 → 환경변수 수정)
- 2차: [이전 SHA 생략] 를 git push 로 자동 배포(수정된 SITE_URL 반영 확인)

## 익명 HTTPS 접근
```
HTTP/2 200 
strict-transport-security: max-age=63072000; includeSubDomains; preload
x-robots-tag: noindex, nofollow
x-vercel-id: icn1::icn1::pw7lb-1796730832050-0f2d01b74ffe
```

## 로그 확인 리허설
```
$ curl "$P/api/clinics?lat=91&lng=127&radiusKm=3"  -> 400
$ curl "$P/api/clinics/C99" -> 404
$ vercel logs -e production -s 10m -n 20
{"requestPath":"/api/clinics","level":"info","message":"{\"level\":\"info\",\"route\":\"/api/clinics\",\"status\":400,\"fields\":[\"lat\"]}", "region":"icn1", ...}
{"requestPath":"/api/clinics/C99","level":"info","message":"{\"level\":\"info\",\"route\":\"/api/clinics/[id]\",\"status\":404}", ...}
```
로그에는 필드 이름만 남고 좌표 원값은 남지 않는다.

## 롤백 리허설 (2026-12-08 20:52:53 KST, 지원자 승인 직후)
```
# 전: /clinics/c01 -> 200, sitemap loc[0]=<loc>https://upfall-clinic-finder-ebon.vercel.app/
$ vercel rollback https://upfall-clinic-finder-6rsm693l4-pgkim42s-projects.vercel.app
> Fetching deployment "https://upfall-clinic-finder-6rsm693l4-pgkim42s-projects.vercel.app" in pgkim42s-projects…
> Rollback in progress…
> Success! upfall-clinic-finder was rolled back to upfall-clinic-finder-6rsm693l4-pgkim42s-projects.vercel.app (dpl_J2RG1gHUwWBbutdsGoE1isS6epKy) [3s]
# 롤백 후: /clinics/c01 -> 404 ([이전 SHA 생략]에는 상세 페이지가 없어 404가 기대값), sitemap loc[0]=<loc>https://upfall-clinic-finder.vercel.app/
$ vercel promote https://upfall-clinic-finder-kg83668gw-pgkim42s-projects.vercel.app
> Fetching deployment "https://upfall-clinic-finder-kg83668gw-pgkim42s-projects.vercel.app" in pgkim42s-projects…
> Promote in progress…
> Success! upfall-clinic-finder was promoted to upfall-clinic-finder-kg83668gw-pgkim42s-projects.vercel.app (dpl_D9Nz953PZRE5widK3NLi67GyhhF5) [3s]
# 복귀 후: /clinics/c01 -> 200, sitemap loc[0]=<loc>https://upfall-clinic-finder-ebon.vercel.app/
```

주의: Hobby 요금제는 직전 프로덕션 배포로만 롤백된다. 롤백 후에는 Vercel 이 git 푸시의 프로덕션 자동 배정을 멈추므로 `vercel promote` 로 최신 배포를 되돌려야 한다(위 기록).
