// token-specimen.html 을 390x844, 1440x900 에서 렌더해 가로 넘침과 주요 높이를 재고 전체 화면 PNG 를 저장한다.
// 저장소 루트에서 실행: node doc/super-research/20261208-194901/tools/render-specimen.mjs
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { mkdir } from "node:fs/promises"
import { chromium } from "@playwright/test"

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const out = path.join(dir, "renders")
await mkdir(out, { recursive: true })
const url = pathToFileURL(path.join(dir, "token-specimen.html")).href

const browser = await chromium.launch()
let failures = 0
try {
	for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
		const context = await browser.newContext({ viewport, reducedMotion: "reduce" })
		const page = await context.newPage()
		const errors = []
		page.on("pageerror", (e) => errors.push(e.message))
		page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
		await page.goto(url, { waitUntil: "load" })
		const m = await page.evaluate(() => {
			const h = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().height)
			const fs = (sel) => getComputedStyle(document.querySelector(sel)).fontSize
			return {
				scrollWidth: document.documentElement.scrollWidth,
				innerWidth: window.innerWidth,
				searchbarOrChip: h(".chip"),
				button: h(".btn"),
				h1: fs("h1"),
				body: fs("body"),
				metric: fs(".metric"),
				fontFamily: getComputedStyle(document.body).fontFamily.slice(0, 40),
			}
		})
		// 키보드 포커스: Tab 으로 첫 칩 라디오에 도달했을 때 칩 테두리 밖에 링이 그려지는지 확인한다.
		for (let i = 0; i < 4; i++) await page.keyboard.press("Tab")
		const focus = await page.evaluate(() => {
			const el = document.activeElement
			const chip = el.closest(".chip")
			return { tag: el.tagName, type: el.type, chipOutline: chip ? getComputedStyle(chip).outlineStyle + " " + getComputedStyle(chip).outlineWidth : null }
		})
		const overflow = m.scrollWidth > m.innerWidth
		if (overflow || errors.length) failures++
		const file = path.join(out, `specimen-${viewport.width}.png`)
		await page.screenshot({ path: file, fullPage: true })
		console.log(JSON.stringify({ viewport: viewport.width, ...m, overflow, focus, errors, screenshot: path.relative(dir, file) }))
		await context.close()
	}
} finally {
	await browser.close()
}
console.log(`가로 넘침 또는 오류가 있는 화면: ${failures}개`)
process.exitCode = failures ? 1 : 0
