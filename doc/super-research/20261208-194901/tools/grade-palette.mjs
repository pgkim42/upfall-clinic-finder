// 밝은 단계(5, 10, 20)는 채도를 줄여 형광색을 피한다. 기준 색의 OKLCH 색상(hue)과 채도를 유지하고, USWDS 등급 휘도 구간 안의 목표 휘도에 맞춘 단계를 만든다.
// 공식 앵커 값(Perplexity #016a71, #01838c)은 생성하지 않고 그대로 쓴다.
// 사용: node grade-palette.mjs
const BANDS = { 5: [0.85, 0.93], 10: [0.75, 0.82], 20: [0.5, 0.65], 30: [0.35, 0.45], 40: [0.225, 0.3], 50: [0.175, 0.183], 60: [0.1, 0.125], 70: [0.05, 0.07], 80: [0.02, 0.04], 90: [0.005, 0.015] }
const TARGET = { 5: 0.92, 10: 0.79, 20: 0.6, 30: 0.4, 40: 0.26, 50: 0.179, 60: 0.112, 70: 0.06, 80: 0.03, 90: 0.012 }

const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
const hexToRgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255)
const luminance = (rgb) => { const [r, g, b] = rgb.map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b }

function rgbToOklch(rgb) {
	const [r, g, b] = rgb.map(toLin)
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
	return [L, Math.hypot(A, B), Math.atan2(B, A)]
}

function oklchToRgb([L, C, h]) {
	const A = C * Math.cos(h), B = C * Math.sin(h)
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
	const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
	const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
	const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
	return lin.map(toGam)
}

const inGamut = (rgb) => rgb.every((c) => c >= -1e-6 && c <= 1 + 1e-6)
const toHex = (rgb) => "#" + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")).join("")

// 목표 휘도에 맞는 OKLCH 명도를 이분 탐색한다. 색역을 벗어나면 채도를 줄인다.
function atLuminance(anchorHex, target, chromaScale) {
	const [, C0, h] = rgbToOklch(hexToRgb(anchorHex))
	let C = C0 * chromaScale
	for (;;) {
		let lo = 0, hi = 1
		for (let i = 0; i < 60; i++) {
			const mid = (lo + hi) / 2
			luminance(oklchToRgb([mid, C, h]).map((c) => Math.min(1, Math.max(0, c)))) < target ? (lo = mid) : (hi = mid)
		}
		const rgb = oklchToRgb([(lo + hi) / 2, C, h])
		if (inGamut(rgb) || C < 1e-4) return toHex(rgb)
		C *= 0.97
	}
}

function gradeOf(hex) {
	const y = luminance(hexToRgb(hex))
	if (y === 1) return 0
	for (const [g, [lo, hi]] of Object.entries(BANDS)) if (y >= lo && y <= hi) return Number(g)
	return null
}

const families = {
	// 색상 기준: Perplexity 잉크 #0b2833 (청록 남색). 회색은 채도를 12~25%로 줄여 중립에 가깝게 둔다.
	gray: { anchor: "#0b2833", chroma: { default: 0.12, 50: 0.25, 90: 0.9, 70: 0.5, 60: 0.45 }, grades: [5, 10, 20, 50, 60, 70, 90] },
	// 색상 기준: Perplexity 청록 #016a71. 50, 60 은 공식 값을 그대로 쓴다.
	teal: { anchor: "#016a71", chroma: { default: 1, 5: 0.22, 10: 0.3, 20: 0.45 }, grades: [5, 10, 20, 70, 80], fixed: { 50: "#01838c", 60: "#016a71" } },
	// 색상 기준: KRDS danger-50 #de3412
	red: { anchor: "#de3412", chroma: { default: 1, 5: 0.15 }, grades: [5, 50, 60] },
	// 색상 기준: KRDS information-60 #096ab3
	blue: { anchor: "#096ab3", chroma: { default: 1, 5: 0.25 }, grades: [5, 60] },
	// 색상 기준: KRDS success-60 #267337
	green: { anchor: "#267337", chroma: { default: 1, 5: 0.25 }, grades: [5, 60] },
}

for (const [name, f] of Object.entries(families)) {
	const out = { ...(f.fixed ?? {}) }
	for (const g of f.grades) out[g] = atLuminance(f.anchor, TARGET[g], f.chroma[g] ?? f.chroma.default)
	for (const g of Object.keys(out).map(Number).sort((a, b) => a - b)) {
		const hex = out[g]
		const y = luminance(hexToRgb(hex))
		console.log(`--${name}-${g}: ${hex}; /* 휘도 ${y.toFixed(3)}, 등급 판정 ${gradeOf(hex)} ${f.fixed?.[g] ? "(공식 값 그대로)" : ""} */`)
	}
}
