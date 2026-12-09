#!/usr/bin/env node
// 사이트에 나오는 글자만 담은 본문 글꼴(Pretendard Variable 서브셋)을 만든다.
// 사용(저장소 루트에서): node scripts/fonts/build-font-subset.mjs
// 필요: 네트워크(원본 내려받기), uv(`uvx` 로 fonttools 실행).
//
// 원본: Pretendard v1.3.9 PretendardVariable.woff2 (SIL OFL 1.1, Reserved Font Name "Pretendard").
// 서브셋은 OFL 의 Modified Version 이라 글꼴 안의 이름을 "Upfall Sans" 로 바꾼다(OFL 3항).
// 데이터나 화면 문구에 새 글자가 생기면 이 스크립트를 다시 돌린다. tests/unit/font-subset.test.ts 가 누락을 잡는다.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const OUT_DIR = join(ROOT, 'src/app/fonts');
const OUT_FONT = join(OUT_DIR, 'upfall-sans.woff2');
const OUT_CODEPOINTS = join(OUT_DIR, 'upfall-sans.codepoints.json');
const SOURCE_URL =
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/variable/woff2/PretendardVariable.woff2';
const SOURCE_SHA256 = '9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4';
const FAMILY = 'Upfall Sans';
// 화면에 직접 나오지 않아도 숫자, 단위, 문장부호가 끊기지 않게 함께 넣는다.
const EXTRA = '…·–—‘’“”→←×%°~';

function siteCodepoints() {
  const files = [join(ROOT, 'data/clinics.json'), join(ROOT, 'data/cases.json')];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(ts|tsx)$/.test(name)) files.push(path);
    }
  };
  walk(join(ROOT, 'src'));
  const set = new Set();
  for (const file of files) for (const ch of readFileSync(file, 'utf8')) set.add(ch.codePointAt(0));
  for (let c = 0x20; c <= 0x7e; c++) set.add(c);
  for (const ch of EXTRA) set.add(ch.codePointAt(0));
  return [...set].filter((c) => c >= 0x20).sort((a, b) => a - b);
}

async function sourceFont(work) {
  const response = await fetch(SOURCE_URL);
  if (!response.ok) throw new Error(`원본 글꼴을 받지 못했습니다: HTTP ${response.status} ${SOURCE_URL}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest !== SOURCE_SHA256) throw new Error(`원본 글꼴 sha256 이 다릅니다: ${digest}`);
  const path = join(work, 'PretendardVariable.woff2');
  writeFileSync(path, bytes);
  return path;
}

const work = mkdtempSync(join(tmpdir(), 'upfall-font-'));
const source = await sourceFont(work);
const codepoints = siteCodepoints();
const unicodes = join(work, 'unicodes.txt');
writeFileSync(unicodes, codepoints.map((c) => `U+${c.toString(16).toUpperCase().padStart(4, '0')}`).join('\n'));
const subset = join(work, 'subset.woff2');
execFileSync(
  'uvx',
  [
    '--from', 'fonttools[woff]==4.69.1', 'pyftsubset', source,
    `--unicodes-file=${unicodes}`, '--flavor=woff2',
    '--layout-features=kern,liga,calt,ccmp,locl,mark,mkmk,tnum',
    `--output-file=${subset}`,
  ],
  { stdio: 'inherit' },
);

// 이름 표를 바꾸고(OFL Reserved Font Name), 실제로 남은 cmap 을 목록으로 쓴다.
const python = `
import json, sys
from fontTools.ttLib import TTFont
src, out_font, out_cp, family = sys.argv[1:5]
font = TTFont(src)
name = font["name"]
for rec in list(name.names):
    if rec.nameID in (1, 16):
        name.setName(family, rec.nameID, rec.platformID, rec.platEncID, rec.langID)
    elif rec.nameID in (3, 4):
        name.setName(family + " Variable", rec.nameID, rec.platformID, rec.platEncID, rec.langID)
    elif rec.nameID == 6:
        name.setName(family.replace(" ", "") + "-Variable", rec.nameID, rec.platformID, rec.platEncID, rec.langID)
    elif rec.nameID == 25:
        name.setName(family.replace(" ", ""), rec.nameID, rec.platformID, rec.platEncID, rec.langID)
font.save(out_font)
cps = sorted(TTFont(out_font).getBestCmap().keys())
json.dump({"family": family, "source": "Pretendard v1.3.9 PretendardVariable.woff2 (SIL OFL 1.1)", "codepoints": cps}, open(out_cp, "w"), indent=0)
`;
execFileSync(
  'uvx',
  ['--from', 'fonttools[woff]==4.69.1', 'python', '-c', python, subset, OUT_FONT, OUT_CODEPOINTS, FAMILY],
  { stdio: 'inherit' },
);

const covered = new Set(JSON.parse(readFileSync(OUT_CODEPOINTS, 'utf8')).codepoints);
const missing = codepoints.filter((c) => !covered.has(c)).map((c) => String.fromCodePoint(c));
console.log(`글자 ${codepoints.length}개 요청, ${covered.size}개 포함, ${statSync(OUT_FONT).size} bytes -> ${OUT_FONT}`);
if (missing.length > 0) console.log(`원본 글꼴에 없어 시스템 글꼴로 보일 글자: ${JSON.stringify(missing.join(''))}`);
if (!existsSync(join(OUT_DIR, 'OFL.txt'))) console.log('경고: src/app/fonts/OFL.txt 라이선스 파일이 없습니다.');
