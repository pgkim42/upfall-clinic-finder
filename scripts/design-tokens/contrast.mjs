// mockup.css 의 :root 값을 읽어 토큰 목록과 지정한 조합의 WCAG 대비를 출력한다.
// 사용(저장소 루트에서): node scripts/design-tokens/contrast.mjs doc/design/mockups/mockup.css scripts/design-tokens/pairs.json
// 입력은 :root 의 6자리 hex 와 var() 별칭만 읽는다(투명도 값 불가). pairs.json 의 use 칸은 DESIGN.md 2.2 표용 설명이다.
// pairs.json: [{ "role": "본문", "fg": "--text", "bg": "--bg-page", "min": 4.5 }]
import { readFileSync } from "node:fs"

const [cssPath, pairsPath] = process.argv.slice(2)
const css = readFileSync(cssPath, "utf8")
// 첫 선언(기본 :root, 모바일 값)을 해석 기준으로 삼고, 미디어 쿼리 재정의는 목록에만 순서대로 보인다.
const vars = new Map()
const declarations = [...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])
for (const [name, value] of declarations) if (!vars.has(name)) vars.set(name, value)

function resolve(name, seen = new Set()) {
	if (seen.has(name)) throw new Error(`alias cycle at ${name}`)
	seen.add(name)
	const raw = vars.get(name)
	if (raw === undefined) throw new Error(`unknown token ${name}`)
	const alias = /^var\((--[\w-]+)\)$/.exec(raw)
	return alias ? resolve(alias[1], seen) : raw
}

function luminance(hex) {
	const h = hex.replace("#", "")
	if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`not a 6-digit hex: ${hex}`)
	const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
		.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
	return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a, b) {
	const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
	return (l1 + 0.05) / (l2 + 0.05)
}

console.log("## 토큰 선언 (파일 순서, 뒤쪽 중복은 미디어 쿼리 재정의)")
for (const [name, raw] of declarations) {
	const alias = /^var\((--[\w-]+)\)$/.exec(raw)
	console.log(alias ? `${name} = ${raw} -> ${resolve(alias[1])}` : `${name} = ${raw}`)
}

const pairs = JSON.parse(readFileSync(pairsPath, "utf8"))
console.log("\n## 대비")
let failures = 0
for (const p of pairs) {
	const fg = resolve(p.fg)
	const bg = resolve(p.bg)
	const r = ratio(fg, bg)
	const ok = r >= p.min
	if (!ok) failures++
	console.log(`${p.role}: ${p.fg} ${fg} on ${p.bg} ${bg} = ${r.toFixed(2)}:1 (기준 ${p.min}:1 ${ok ? "통과" : "미달"})`)
}
console.log(`\n조합 ${pairs.length}개, 미달 ${failures}개`)
process.exitCode = failures ? 1 : 0
