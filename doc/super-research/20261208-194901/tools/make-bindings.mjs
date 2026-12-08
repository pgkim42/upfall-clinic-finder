// 보고서의 숫자와 인용 자리마다, 인용한 출처 스냅샷에서 그 값을 담은 유일한 문맥을 찾아 bindings JSON 을 만든다.
// 찾지 못한 자리는 stderr 로 보고하고 종료 코드 1. 실제 판정은 report-tools fact verify 가 한다.
// 사용: node make-bindings.mjs <session-dir> <report.md> <out.json>
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const SKILL = "/Users/pgkim/.local/share/omp-superkit/skills/super-research/scripts"
const { reportMentions, numericMentions, excerptRanges } = await import(`${SKILL}/fidelity-mentions.mjs`)
const { projectText } = await import(`${SKILL}/fidelity-text.mjs`)

const [sessionDir, reportPath, outPath] = process.argv.slice(2)
const blocks = projectText(readFileSync(reportPath, "utf8"), "md")
const cache = new Map()
function sourceBlocks(id) {
	if (!cache.has(id)) {
		const dir = join(sessionDir, "source-snapshots", id)
		const meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8"))
		cache.set(id, projectText(readFileSync(join(dir, "raw"), "utf8"), meta.format))
	}
	return cache.get(id)
}

const countRanges = (blocksOf, excerpt) => blocksOf.reduce((n, b) => n + excerptRanges(b.text, excerpt).length, 0)

function supports(kind, value, text, start, end) {
	const amounts = numericMentions(text)
	if (kind === "quote") {
		return excerptRanges(text, value).filter((r) => r.start >= start && r.end <= end
			&& amounts.every((a) => a.end <= r.start || a.start >= r.end || (a.start >= r.start && a.end <= r.end))).length === 1
	}
	return amounts.filter((a) => a.start >= start && a.end <= end && a.value === value).length === 1
}

// 값이 들어 있는 위치를 찾고, 공백 단위로 문맥을 넓혀 출처 전체에서 유일해지는 가장 짧은 발췌를 고른다.
function findExcerpt(kind, value, id) {
	const all = sourceBlocks(id)
	for (const b of all) {
		const hits = kind === "quote"
			? excerptRanges(b.text, value)
			: numericMentions(b.text).filter((a) => a.value === value)
		for (const h of hits) {
			let s = h.start, e = h.end
			for (let step = 0; step < 40; step++) {
				const excerpt = b.text.slice(s, e).trim()
				const local = b.text.indexOf(excerpt, Math.max(0, s - 1))
				if (countRanges(all, excerpt) === 1 && supports(kind, value, b.text, local, local + excerpt.length)) return excerpt
				const ns = b.text.lastIndexOf(" ", s - 2)
				const ne = b.text.indexOf(" ", e + 1)
				s = ns < 0 ? 0 : ns + 1
				e = ne < 0 ? b.text.length : ne
				if (s === 0 && e === b.text.length && step > 0) break
			}
		}
	}
	return null
}

const rows = [], problems = []
for (const block of blocks) {
	const { cites, sites } = reportMentions(block)
	const seen = new Map()
	for (const s of sites) seen.set(`${s.kind}|${s.value}`, (seen.get(`${s.kind}|${s.value}`) ?? 0) + 1)
	for (const site of sites) {
		const where = block.text.slice(0, 90)
		if (seen.get(`${site.kind}|${site.value}`) > 1) { problems.push(`중복 값 ${site.value} :: ${where}`); continue }
		if (site.needsUnit) { problems.push(`표 안 단위 없는 숫자 ${site.value} :: ${where}`); continue }
		if (cites.size !== 1) { problems.push(`출처 ${cites.size}개 (${site.kind} ${site.value}) :: ${where}`); continue }
		const id = [...cites][0]
		const excerpt = findExcerpt(site.kind, site.value, id)
		if (!excerpt) { problems.push(`${id} 에서 못 찾음 (${site.kind} ${site.value}) :: ${where}`); continue }
		rows.push({ kind: site.kind, block: block.text, value: site.value, source: id, excerpt })
	}
}
writeFileSync(outPath, JSON.stringify(rows, null, 2) + "\n")
console.log(`바인딩 ${rows.length}개, 문제 ${problems.length}개`)
for (const p of problems) console.error(p)
process.exitCode = problems.length ? 1 : 0
