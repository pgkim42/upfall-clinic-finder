// tokens.css 의 원시 색(--white, --<family>-<grade>) 모든 쌍에 대해 매직넘버 규칙이 성립하는지 반증을 시도한다.
// 등급 차 50 이상 -> 4.5:1 이상, 40 이상 -> 3:1 이상이어야 한다.
// 사용(저장소 루트에서): node scripts/design-tokens/magic-number-check.mjs doc/super-research/20261208-194901/tokens.css
// 입력은 --white 와 --<계열>-<등급> 이름의 원시 색을 가진 팔레트(연구 tokens.css)이다. mockup.css 는 역할 이름을 써서 대상이 아니며, 그쪽은 contrast.mjs 가 검증한다.
import { readFileSync } from "node:fs"

const css = readFileSync(process.argv[2], "utf8")
const prims = [...css.matchAll(/--(white|[a-z]+-(\d+)):\s*(#[0-9a-fA-F]{6});/g)]
	.map((m) => ({ name: m[1], grade: m[1] === "white" ? 0 : Number(m[2]), hex: m[3] }))
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

let checked50 = 0, checked40 = 0, fails = 0, min50 = Infinity, min40 = Infinity
for (let i = 0; i < prims.length; i++) for (let j = i + 1; j < prims.length; j++) {
	const a = prims[i], b = prims[j]
	const diff = Math.abs(a.grade - b.grade)
	const r = ratio(a.hex, b.hex)
	if (diff >= 50) { checked50++; min50 = Math.min(min50, r); if (r < 4.5) { fails++; console.log(`실패 ${a.name} ${b.name} 차 ${diff} = ${r.toFixed(2)}:1`) } }
	else if (diff >= 40) { checked40++; min40 = Math.min(min40, r); if (r < 3) { fails++; console.log(`실패 ${a.name} ${b.name} 차 ${diff} = ${r.toFixed(2)}:1`) } }
}
// 줄마다 빈 줄을 두어 각 결과가 독립된 문단으로 읽히게 한다(인용 검증에서 다음 줄 단어가 단위로 붙지 않게).
console.log(`원시 색 ${prims.length}개\n`)
console.log(`등급 차 50 이상 쌍 ${checked50}개, 최소 대비 ${min50.toFixed(2)}:1\n`)
console.log(`등급 차 40 이상 50 미만 쌍 ${checked40}개, 최소 대비 ${min40.toFixed(2)}:1\n`)
console.log(`규칙 위반 ${fails}건`)
process.exitCode = fails ? 1 : 0
