// 이 사이트에 나오는 글자를 덮는 Pretendard Variable 동적 서브셋 조각과 바이트 합을 계산한다.
// 사용: node font-subset-cost.mjs <dynamic-subset.css> <text files...>
// 조각 크기는 jsDelivr 에서 각 woff2 를 실제로 내려받아 잰다(Content-Length 가 아니라 받은 바이트).
import { readFileSync } from "node:fs"

const [cssPath, ...textPaths] = process.argv.slice(2)
const css = readFileSync(cssPath, "utf8")
const faces = [...css.matchAll(/src: url\(([^)]+)\)[^;]*;\s*unicode-range: ([^;]+);/g)].map((m) => ({
	file: m[1].split("/").pop(),
	ranges: m[2].split(",").map((r) => {
		const [a, b] = r.trim().replace(/^U\+/i, "").split("-")
		return [parseInt(a, 16), parseInt(b ?? a, 16)]
	}),
}))

const chars = new Set()
for (const p of textPaths) for (const ch of readFileSync(p, "utf8")) chars.add(ch.codePointAt(0))
const printable = [...chars].filter((c) => c > 0x20)
const hangul = printable.filter((c) => c >= 0xac00 && c <= 0xd7a3)

const needed = faces.filter((f) => printable.some((c) => f.ranges.some(([a, b]) => c >= a && c <= b)))
const uncovered = printable.filter((c) => !faces.some((f) => f.ranges.some(([a, b]) => c >= a && c <= b)))

let total = 0
const sizes = []
for (const f of needed) {
	const url = `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/variable/woff2-dynamic-subset/${f.file}`
	const res = await fetch(url)
	if (!res.ok) throw new Error(`${res.status} ${url}`)
	const bytes = (await res.arrayBuffer()).byteLength
	sizes.push(bytes)
	total += bytes
}

console.log(`입력 파일: ${textPaths.join(", ")}`)
console.log(`서브셋 조각 전체: ${faces.length}개`)
console.log(`사이트 글자 종류: ${printable.length}자 (한글 음절 ${hangul.length}자)`)
console.log(`필요한 조각: ${needed.length}개`)
console.log(`필요한 조각 바이트 합: ${total} bytes (${(total / 1024).toFixed(1)} KiB)`)
console.log(`조각 하나 최소 ${Math.min(...sizes)} bytes, 최대 ${Math.max(...sizes)} bytes`)
console.log(`덮지 못한 글자: ${uncovered.length}자 ${uncovered.map((c) => String.fromCodePoint(c)).join("")}`)
