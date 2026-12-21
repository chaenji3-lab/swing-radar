# 스윙 레이더 (공개 웹앱)

국내·미국 3,000여 종목을 매일 장 마감 뒤 일봉으로 스캔해 **날짜별 추천 · ⚡ 당일 단타 · 진입 타점 · 지수 ETF 20개 · 📉 스토캐스틱 20↓ · 급등 · 섹터별 종목**과 일/주/월 차트, 분할매수 계산기를 정리하는 차트·수급 데이터 분석 도구입니다.

- 공개 주소: <https://chaenji3-lab.github.io/swing-radar/>
- 폰 바탕화면에 앱 아이콘으로 설치(홈 화면 추가)할 수 있습니다 — `manifest.webmanifest`, `sw.js`, 아이콘 PNG(`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`). `data/` 밖의 이 파일들은 export 스크립트가 건드리지 않습니다.
- 정적 호스팅(GitHub Pages)이라 데이터는 `data/` 아래 JSON 스냅샷으로 들어갑니다.
  - `data/load.json` — 스캔 요약·날짜 목록·섹터·ETF 요약
  - `data/day_YYYY-MM-DD.json` — 날짜별 추천 종목과 추천일 이후 체결·수익률 경로
  - `data/entries.json`, `data/etfs.json`, `data/rank1123.json`, `data/feed_{섹터}.json`
  - `data/scalp.json` — ⚡ 당일 단타 관찰 후보 (당일 거래대금 상위권에서 끼·일봉/5분봉 추세추종 흐름을 본 상위 5종목, 종목별 `perspective` 관점 문구 포함)
  - `data/stochastic.json` — 📉 스토캐스틱 20↓ (일봉 스토캐스틱 슬로우 5·3·3 · Slow %K ≤ 20 과매도 종목 + 지수·섹터 ETF 50개, 골든크로스/반등 시도/과매도 지속 상태·관점 문구 포함)
  - `data/charts/{symbol}.json` — 일·주·월 캔들 + 이동평균 5·20·60
  - `data/stocks/{symbol}.json` — 종목 상세(분할매수·분할매도·근거)
  - `data/quotes.json`, `data/search.json` — 관심종목 시세·종목 검색
- 비로그인 방문자는 서비스 소개와 각 탭 **상위 3종목 + 종합 의견**을 미리 볼 수 있고, 무료 회원가입(이메일·이름·비밀번호) 후 **전체 종목 · 일/주/월 차트 · 분할매수 계산기 · 관심종목**이 열립니다. 가입 정보는 서버가 아니라 방문자의 브라우저(`localStorage`)에만 저장됩니다.

## 데이터 갱신

개인용 미니앱 스캔(`work/stock-swing-app/scan.py`)이 끝난 뒤 export 스크립트가 이 저장소의 `data/`를 새로 씁니다.

```bash
python3 work/stock-swing-app/export_public.py --push
```

면책: 본 서비스는 투자자문업·유사투자자문업에 해당하지 않는 차트·수급 데이터 분석 도구입니다. 모든 투자 판단과 책임은 이용자 본인에게 있습니다.
