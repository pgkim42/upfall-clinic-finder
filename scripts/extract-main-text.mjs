#!/usr/bin/env node
// Usage: node scripts/extract-main-text.mjs <URL>
// Prints the plain visible text inside <main> (script/style/svg removed), for a body-only check.
import { pathToFileURL } from 'node:url';

const UA = 'upfall-clinic-finder-verify/1.0';

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body) => {
    if (body[0] === '#') {
      const code = body[1].toLowerCase() === 'x' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

const BLOCK_TAGS =
  'address|article|aside|blockquote|dd|details|dialog|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|summary|table|tbody|td|tfoot|th|thead|tr|ul|br|legend|option|select';

/** Returns the visible plain text of the first <main>, or null when there is no <main>. */
export function extractMainText(html) {
  const open = /<main(\s[^>]*)?>/i.exec(html);
  if (!open) return null;
  const start = open.index + open[0].length;
  const end = html.toLowerCase().lastIndexOf('</main>');
  let inner = html.slice(start, end > start ? end : undefined);
  inner = inner
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|svg|template|noscript)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(new RegExp(`</?(?:${BLOCK_TAGS})\\b[^>]*>`, 'gi'), '\n')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(inner)
    .split('\n')
    .map((line) => line.replace(/[ \t\r\f\v]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

async function main() {
  const url = process.argv[2];
  if (!url) {
    console.error('Usage: node scripts/extract-main-text.mjs <URL>');
    process.exit(2);
  }
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) {
    console.error(`HTTP ${res.status} for ${url}`);
    process.exit(1);
  }
  const text = extractMainText(await res.text());
  if (text === null) {
    console.error('No <main> element found');
    process.exit(1);
  }
  console.log(text);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
