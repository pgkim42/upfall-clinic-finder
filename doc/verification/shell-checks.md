# T4 셸 검증 (2026-12-08 20:37 KST, pnpm build && pnpm start, 서버 PID 64263 새로 시작)
```
$ curl -s localhost:3000/sitemap.xml | grep -o '<loc>' | wc -l
12
<loc>http://localhost:3000/</loc>
<lastmod>2026-12-08</lastmod>
<loc>http://localhost:3000/clinics</loc>
<lastmod>2026-12-08</lastmod>
$ curl -s localhost:3000/robots.txt
User-Agent: *
Allow: /

Sitemap: http://localhost:3000/sitemap.xml

$ curl -sI localhost:3000/ | grep -iE 'x-robots|referrer|x-content'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Robots-Tag: noindex, nofollow
$ curl -s localhost:3000/ | grep -o '<meta name="robots"[^>]*>'
<meta name="robots" content="noindex, nofollow"/>
$ curl -s -o /dev/null -w '%{http_code}' localhost:3000/no-such-page
404
$ 404 본문 가상기관 안내 문구 포함 수
1
```

## 운영 전환 확인: SITE_INDEXABLE=true 로 빌드/실행
```
$ curl -sI localhost:3000/ | grep -ic x-robots-tag
0
$ curl -s localhost:3000/ | grep -o '<meta name="robots"[^>]*>'
<meta name="robots" content="index, follow"/>
```
기본값(false)으로 다시 빌드해 원복함.
