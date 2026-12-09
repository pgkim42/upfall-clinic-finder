import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../..');

function charsOf(files: readonly string[]): Set<string> {
  const chars = new Set<string>();
  for (const file of files) {
    for (const ch of readFileSync(file, 'utf8')) {
      if ((ch.codePointAt(0) ?? 0) >= 0x20) chars.add(ch);
    }
  }
  return chars;
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe('본문 글꼴 서브셋', () => {
  it('지점 데이터와 화면 문구의 모든 글자가 글꼴에 들어 있다(없으면 scripts/fonts/build-font-subset.mjs 재실행)', () => {
    const manifest = JSON.parse(
      readFileSync(join(ROOT, 'src/app/fonts/upfall-sans.codepoints.json'), 'utf8'),
    ) as { codepoints: number[] };
    const covered = new Set(manifest.codepoints);
    const used = charsOf([join(ROOT, 'data/clinics.json'), ...sourceFiles(join(ROOT, 'src'))]);

    const missing = [...used].filter((ch) => !covered.has(ch.codePointAt(0) ?? -1));

    expect(missing.join('')).toBe('');
  });
});
