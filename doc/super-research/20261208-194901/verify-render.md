# verify-render

- 주장: C14 토큰을 입힌 견본 페이지가 390px 과 1440px 에서 가로 넘침과 콘솔 오류 없이 렌더되고, 키보드 포커스 링이 그려진다.
- 반대 증거: 1회차 렌더에서 견본 CSS 문제 3건(좌우 여백 소실, 필터 그룹 간격 없음, 데스크톱 버튼 전체 폭)을 시각 확인으로 찾았다. 수치 검사만으로는 잡히지 않았다.
- 실행 소스: tools/render-specimen.mjs, token-specimen.html, tokens.css
- 환경: macOS 27.2.1 arm64, Node v24.22.3, @playwright/test 1.65.2, Chromium(Playwright 번들), reducedMotion reduce
- 2회차 전체 출력:

```text
{"viewport":390,"scrollWidth":390,"innerWidth":390,"searchbarOrChip":40,"button":56,"h1":"28px","body":"16px","metric":"24px","fontFamily":"system-ui, -apple-system, \"system-ui\", \"","overflow":false,"focus":{"tag":"INPUT","type":"radio","chipOutline":"solid 3px"},"errors":[],"screenshot":"renders/specimen-390.png"}
{"viewport":1440,"scrollWidth":1440,"innerWidth":1440,"searchbarOrChip":40,"button":56,"h1":"40px","body":"17px","metric":"24px","fontFamily":"system-ui, -apple-system, \"system-ui\", \"","overflow":false,"focus":{"tag":"INPUT","type":"radio","chipOutline":"solid 3px"},"errors":[],"screenshot":"renders/specimen-1440.png"}
가로 넘침 또는 오류가 있는 화면: 0개
```

- 시각 확인: renders/specimen-390.png, renders/specimen-1440.png 을 직접 열어 1회차 문제 3건이 사라진 것을 확인했다.
- 판정: CONFIRMED(견본 한정). 실제 Next.js 화면은 구현 뒤 별도로 확인해야 한다.
