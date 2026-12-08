#!/usr/bin/env node
// Usage: node scripts/verify-geo.mjs <BASE_URL> [--out file.md]
// Plain-fetch verification of initial HTML (no JS execution): sitemap, robots, meta, JSON-LD vs data, html-validate.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HtmlValidate } from 'html-validate';
import { extractMainText } from './extract-main-text.mjs';

const UA = 'upfall-clinic-finder-verify/1.0';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Reasons for rules relaxed in .htmlvalidate.json (JSON has no comments; the schema is strict, so they live here).
const RELAXED_RULES = [
  ['void-style', 'React/Next serialise void elements as `<meta charSet="utf-8"/>`; the recommended "omit" style would flag every page.'],
  ['attribute-boolean-style', 'React serialises boolean attributes as `async=""`/`hidden=""`; the recommended "omit" style would flag framework output.'],
  ['no-inline-style', 'Next/React inject `style` attributes (e.g. hidden/measurement helpers) that the app does not author.'],
  ['attr-case', 'React serialises DOM props in camelCase (`charSet`, `fetchPriority`, `noModule`); HTML attribute names are case-insensitive.'],
  ['attribute-empty-style', 'React renders its Suspense placeholder as `<div hidden="">`.'],
  ['valid-id (relaxed, not off)', 'Turbopack emits `<script id="_R_">`; HTML5 allows any non-space id, so the rule stays on in relaxed mode for app-authored ids.'],
];

const args = process.argv.slice(2);
const outIndex = args.indexOf('--out');
const outFile = outIndex >= 0 ? args[outIndex + 1] : null;
const baseArg = args.find((a, i) => !a.startsWith('--') && (outIndex < 0 || i !== outIndex + 1));
if (!baseArg || (outIndex >= 0 && !outFile)) {
  console.error('Usage: node scripts/verify-geo.mjs <BASE_URL> [--out file.md]');
  process.exit(2);
}
const BASE = baseArg.replace(/\/+$/, '');

const data = JSON.parse(readFileSync(resolve(ROOT, 'data/clinics.json'), 'utf8'));
const clinics = data.clinics;
const htmlValidateConfig = JSON.parse(readFileSync(resolve(ROOT, '.htmlvalidate.json'), 'utf8'));

const pages = [
  { path: '/', url: `${BASE}/`, clinic: null },
  { path: '/clinics', url: `${BASE}/clinics`, clinic: null },
  ...clinics.map((c) => ({ path: `/clinics/${c.slug}`, url: `${BASE}/clinics/${c.slug}`, clinic: c })),
];

const rows = [];
function record(name, ok, detail) {
  rows.push({ n: rows.length + 1, name, ok, detail });
}
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const norm = (s) => s.replace(/\s+/g, ' ').trim();

async function get(url) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow' });
    return { status: res.status, headers: res.headers, body: await res.text(), error: null };
  } catch (error) {
    return { status: 0, headers: new Headers(), body: '', error: String(error) };
  }
}

function parseAttrs(tag) {
  const attrs = {};
  const re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  const inner = tag.replace(/^<[a-z0-9-]+/i, '').replace(/\/?>$/, '');
  for (const m of inner.matchAll(re)) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return attrs;
}
function decode(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}
function metaContent(html, name) {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = parseAttrs(m[0]);
    if ((a.name ?? '').toLowerCase() === name) return decode(a.content ?? '');
  }
  return null;
}
function canonicalOf(html) {
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const a = parseAttrs(m[0]);
    if ((a.rel ?? '').toLowerCase().split(/\s+/).includes('canonical')) return decode(a.href ?? '');
  }
  return null;
}
function titleOf(html) {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return m ? norm(decode(m[1])) : null;
}
function jsonLdBlocks(html) {
  return [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
}

// Runs a per-page predicate set; returns failure strings.
function perPage(list, fn) {
  const fails = [];
  for (const p of list) {
    const msg = fn(p);
    if (msg) fails.push(`${p.path}: ${msg}`);
  }
  return fails;
}
function recordPerPage(name, list, fn, okDetail) {
  const fails = perPage(list, fn);
  record(name, fails.length === 0, fails.length ? fails.join('; ') : okDetail);
}

// ---- Fetch everything ----
const sitemap = await get(`${BASE}/sitemap.xml`);
const robots = await get(`${BASE}/robots.txt`);
const fetched = new Map();
for (const p of pages) fetched.set(p.path, await get(p.url));

// ---- Site-level checks ----
record('sitemap.xml 200', sitemap.status === 200, `status ${sitemap.status}${sitemap.error ? ` ${sitemap.error}` : ''}`);
const locs = [...sitemap.body.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => decode(m[1]));
const normLoc = (u) => (u === `${BASE}/` ? BASE : u);
const expected = pages.map((p) => normLoc(p.url));
const gotNorm = locs.map(normLoc);
const missing = expected.filter((u) => !gotNorm.includes(u));
const extra = gotNorm.filter((u) => !expected.includes(u));
const dup = gotNorm.filter((u, i) => gotNorm.indexOf(u) !== i);
record(
  'sitemap <loc> = 기대 URL 집합 (지점 수 + 2)',
  locs.length === expected.length && !missing.length && !extra.length && !dup.length,
  `loc ${locs.length}개; 누락 [${missing.join(', ')}]; 초과 [${extra.join(', ')}]; 중복 [${dup.join(', ')}]`,
);

record('robots.txt 200', robots.status === 200, `status ${robots.status}${robots.error ? ` ${robots.error}` : ''}`);
record('robots.txt Allow: /', /^\s*Allow:\s*\/\s*$/im.test(robots.body), 'Allow: / 줄 확인');
const sitemapLine = /^\s*Sitemap:\s*(\S+)\s*$/im.exec(robots.body);
record(
  'robots.txt Sitemap 줄',
  !!sitemapLine && sitemapLine[1] === `${BASE}/sitemap.xml`,
  sitemapLine ? `Sitemap: ${sitemapLine[1]}` : 'Sitemap 줄 없음',
);

const sitemapFails = [];
for (const u of locs) {
  const r = await get(u);
  if (r.status !== 200) sitemapFails.push(`${u} -> ${r.status || r.error}`);
}
record('sitemap 각 URL 200', locs.length > 0 && sitemapFails.length === 0, sitemapFails.length ? sitemapFails.join('; ') : `${locs.length}개 URL 모두 200`);

// ---- Per-page checks ----
const pageStatusFails = perPage(pages, (p) => (fetched.get(p.path).status === 200 ? '' : `status ${fetched.get(p.path).status}`));
record('12개 페이지 HTML 수집 200', pageStatusFails.length === 0, pageStatusFails.join('; ') || '12개 페이지 200');
const okPages = pages.filter((p) => fetched.get(p.path).status === 200);
const html = (p) => fetched.get(p.path).body;

recordPerPage('<title> 존재', pages, (p) => (titleOf(html(p)) ? '' : 'title 없음'), '12개 페이지 title 있음');
recordPerPage('meta description 존재', pages, (p) => (metaContent(html(p), 'description')?.trim() ? '' : 'description 없음'), '12개 페이지 description 있음');
{
  const titles = pages.map((p) => titleOf(html(p)) ?? '');
  const d = titles.filter((t, i) => t && titles.indexOf(t) !== i);
  record('<title> 12개 간 고유', d.length === 0 && titles.every(Boolean), d.length ? `중복: ${[...new Set(d)].join(' / ')}` : '12개 모두 고유');
  const descs = pages.map((p) => metaContent(html(p), 'description') ?? '');
  const dd = descs.filter((t, i) => t && descs.indexOf(t) !== i);
  record('meta description 12개 간 고유', dd.length === 0 && descs.every(Boolean), dd.length ? `중복: ${[...new Set(dd)].join(' / ')}` : '12개 모두 고유');
}
recordPerPage(
  'canonical = BASE_URL + path',
  pages,
  (p) => {
    const c = canonicalOf(html(p));
    if (!c) return 'canonical 없음';
    return (p.path === '/' ? c === BASE || c === `${BASE}/` : c === p.url) ? '' : `canonical ${c}`;
  },
  '12개 canonical 일치',
);
recordPerPage(
  'meta robots noindex',
  pages,
  (p) => (/noindex/i.test(metaContent(html(p), 'robots') ?? '') ? '' : `meta robots=${metaContent(html(p), 'robots')}`),
  '12개 페이지 meta robots noindex',
);
recordPerPage(
  'X-Robots-Tag 헤더 noindex',
  pages,
  (p) => (/noindex/i.test(fetched.get(p.path).headers.get('x-robots-tag') ?? '') ? '' : `x-robots-tag=${fetched.get(p.path).headers.get('x-robots-tag')}`),
  '12개 응답 헤더 noindex',
);
const noticeNorm = norm(data.notice);
recordPerPage(
  '가상기관 notice 문구 포함',
  pages,
  (p) => (norm(decode(html(p).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' '))).includes(noticeNorm) ? '' : 'notice 문구 없음'),
  '12개 페이지에 data notice 포함',
);

// ---- Detail pages ----
const details = pages.filter((p) => p.clinic);
const SPECIALTY_URL = { 피부과: 'https://schema.org/Dermatology', 치과: 'https://schema.org/Dentistry' };
const ld = new Map();
const ldFails = [];
for (const p of details) {
  const blocks = jsonLdBlocks(html(p));
  if (blocks.length !== 1) {
    ldFails.push(`${p.path}: JSON-LD ${blocks.length}개`);
    continue;
  }
  try {
    ld.set(p.path, JSON.parse(blocks[0]));
  } catch (e) {
    ldFails.push(`${p.path}: JSON 파싱 실패 ${e.message}`);
  }
}
record('상세 10개 JSON-LD 정확히 1개, 파싱 성공', ldFails.length === 0, ldFails.join('; ') || '10개 모두 1개, 파싱 성공');

const withLd = details.filter((p) => ld.has(p.path));
const eq = (a, b) => (a === b ? '' : `${JSON.stringify(a)} != ${JSON.stringify(b)}`);
const ldCheck = (name, fn, ok) => recordPerPage(name, withLd, (p) => fn(ld.get(p.path), p.clinic, p), ok);
ldCheck('JSON-LD @type MedicalClinic', (j) => eq(j['@type'], 'MedicalClinic'), '10개 MedicalClinic');
ldCheck('JSON-LD name = data', (j, c) => eq(j.name, c.name), '10개 일치');
ldCheck('JSON-LD address (streetAddress/addressLocality/addressRegion) = data', (j, c) =>
  [eq(j.address?.streetAddress, c.address.display), eq(j.address?.addressLocality, c.address.district), eq(j.address?.addressRegion, c.address.city)].filter(Boolean).join(', '), '10개 일치');
ldCheck('JSON-LD geo lat/lng = data', (j, c) =>
  [eq(Number(j.geo?.latitude), c.latitude), eq(Number(j.geo?.longitude), c.longitude)].filter(Boolean).join(', '), '10개 일치');
ldCheck('JSON-LD openingHoursSpecification = data', (j, c) => {
  const specs = Array.isArray(j.openingHoursSpecification) ? j.openingHoursSpecification : [];
  const days = (s) => (Array.isArray(s.dayOfWeek) ? s.dayOfWeek : [s.dayOfWeek]).map((d) => String(d).replace(/^https?:\/\/schema\.org\//, ''));
  const wk = specs.find((s) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].every((d) => days(s).includes(d)));
  const sat = specs.find((s) => days(s).includes('Saturday'));
  const errs = [];
  const w = c.openingHours.weekdays;
  if (!wk) errs.push('평일 spec 없음');
  else if (wk.opens !== w.opens || wk.closes !== w.closes) errs.push(`평일 ${wk.opens}-${wk.closes} != ${w.opens}-${w.closes}`);
  const s = c.openingHours.saturday;
  if (s) {
    if (!sat) errs.push('토요일 spec 없음');
    else if (sat.opens !== s.opens || sat.closes !== s.closes) errs.push(`토 ${sat.opens}-${sat.closes} != ${s.opens}-${s.closes}`);
  } else if (sat) errs.push('데이터는 토요일 휴무인데 Saturday spec 존재');
  return errs.join(', ');
}, '10개 일치 (토요일은 데이터가 있을 때만 존재)');
ldCheck('JSON-LD url = canonical = BASE_URL + path', (j, c, p) => {
  const canon = canonicalOf(html(p));
  return [eq(j.url, p.url), eq(j.url, canon)].filter(Boolean).join(', ');
}, '10개 일치');
ldCheck('JSON-LD medicalSpecialty (내과 없음, 피부과 Dermatology, 치과 Dentistry)', (j, c) => {
  const want = SPECIALTY_URL[c.specialty];
  if (!want) return 'medicalSpecialty' in j ? `내과인데 medicalSpecialty=${j.medicalSpecialty}` : '';
  return eq(j.medicalSpecialty, want);
}, '10개 일치');

const mainText = new Map();
for (const p of okPages) mainText.set(p.path, norm(extractMainText(html(p)) ?? ''));
recordPerPage('상세 <main> 텍스트에 이름, 주소 표시', details, (p) => {
  const t = mainText.get(p.path) ?? '';
  return [t.includes(norm(p.clinic.name)) ? '' : '이름 없음', t.includes(norm(p.clinic.address.display)) ? '' : '주소 없음'].filter(Boolean).join(', ');
}, '10개 일치');
recordPerPage('상세 <main> 텍스트에 평일/토요일 시간 표시', details, (p) => {
  const t = mainText.get(p.path) ?? '';
  const { weekdays, saturday } = p.clinic.openingHours;
  const errs = [];
  if (!t.includes(`${weekdays.opens}-${weekdays.closes}`)) errs.push(`평일 ${weekdays.opens}-${weekdays.closes} 없음`);
  if (saturday && !t.includes(`${saturday.opens}-${saturday.closes}`)) errs.push(`토 ${saturday.opens}-${saturday.closes} 없음`);
  return errs.join(', ');
}, '10개 일치');
recordPerPage('상세 HTML 내부 링크 (/ 또는 /clinics)', details, (p) => {
  const found = [...html(p).matchAll(/<a\b[^>]*>/gi)].some((m) => {
    const h = parseAttrs(m[0]).href;
    return h === '/' || h === '/clinics' || h === `${BASE}/` || h === `${BASE}/clinics`;
  });
  return found ? '' : '내부 링크 없음';
}, '10개 모두 존재');

// ---- Error paths ----
const nf1 = await get(`${BASE}/clinics/c99`);
record('/clinics/c99 404', nf1.status === 404, `status ${nf1.status}`);
const nf2 = await get(`${BASE}/api/clinics/C99`);
record('/api/clinics/C99 404', nf2.status === 404, `status ${nf2.status}`);
const bad = await get(`${BASE}/api/clinics?lat=91&lng=127&radiusKm=3`);
record('/api/clinics?lat=91 400', bad.status === 400, `status ${bad.status}`);
const leaks = ['stack', '    at ', 'node_modules', '/Users/', 'process.env'].filter((s) => bad.body.includes(s));
record('400 응답 본문에 스택/경로 노출 없음', leaks.length === 0, leaks.length ? `발견: ${leaks.map((s) => JSON.stringify(s)).join(', ')}` : '금지 문자열 없음');

// ---- html-validate ----
const validator = new HtmlValidate(htmlValidateConfig);
const hv = [];
for (const p of okPages) {
  const report = await validator.validateString(html(p));
  const msgs = report.results.flatMap((r) => r.messages);
  const errors = msgs.filter((m) => m.severity === 2);
  const warnings = msgs.filter((m) => m.severity === 1);
  const rules = {};
  for (const m of msgs) rules[m.ruleId ?? 'parse'] = (rules[m.ruleId ?? 'parse'] ?? 0) + 1;
  hv.push({ path: p.path, errors: errors.length, warnings: warnings.length, rules, first: errors.slice(0, 3) });
}
const hvFails = hv.filter((r) => r.errors > 0);
record(
  'html-validate 오류 0건 (12개 페이지)',
  hv.length === pages.length && hvFails.length === 0,
  hvFails.length
    ? hvFails.map((r) => `${r.path}: error ${r.errors} [${Object.keys(r.rules).join(', ')}]`).join('; ')
    : `검증 ${hv.length}개 페이지, error 0건`,
);

// ---- Report ----
const fails = rows.filter((r) => !r.ok).length;
const out = [];
out.push('# GEO 검증 리포트', '');
out.push(`- BASE_URL: ${BASE}`, `- 실행 시각: ${new Date().toISOString()}`, `- 요약: 전체 ${rows.length}건, PASS ${rows.length - fails}건, FAIL ${fails}건`, '');
out.push('| # | 검사 | 결과 | 상세 |', '| --- | --- | --- | --- |');
for (const r of rows) out.push(`| ${r.n} | ${cell(r.name)} | ${r.ok ? 'PASS' : 'FAIL'} | ${cell(r.detail)} |`);
out.push('', '## html-validate', '', '설정: `.htmlvalidate.json` (`html-validate:recommended` 확장). 완화한 규칙과 근거:', '');
for (const [rule, why] of RELAXED_RULES) out.push(`- \`${rule}\`: ${why}`);
out.push('', '| 페이지 | error | warning | 규칙 |', '| --- | --- | --- | --- |');
for (const r of hv) {
  const ruleText = Object.entries(r.rules).map(([k, v]) => `${k} x${v}`).join(', ') || '-';
  out.push(`| ${r.path} | ${r.errors} | ${r.warnings} | ${cell(ruleText)} |`);
}
const detailsOut = hv.filter((r) => r.first.length);
if (detailsOut.length) {
  out.push('', '오류 예시 (페이지당 최대 3건):', '');
  for (const r of detailsOut) for (const m of r.first) out.push(`- ${r.path} ${m.ruleId}: ${cell(m.message)} (line ${m.line}, col ${m.column})`);
}
const report = out.join('\n') + '\n';
process.stdout.write(report);
if (outFile) {
  const target = resolve(process.cwd(), outFile);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, report);
}
process.exit(fails ? 1 : 0);
