# 🗒️ 먼데이 메모장 PWA (monday.haebollag.com)

해볼락 팀원(백승열·이산하·정지수)이 PC·휴대폰에 **앱처럼 설치해** 쓰는 먼데이 메모장.
monday.com에서 **나에게 배정된 미완료 작업**만 종이 메모장처럼 모아 보여줍니다.

- 라이브: <https://monday.haebollag.com>
- 원본 위젯: `monday-memo.html` (단일 HTML, 외부 CDN 0) — 이 저장소의 `index.html`은 여기에 PWA 기능만 얹은 판
- 토큰·설정은 각자 브라우저의 `localStorage`에만 저장됩니다. 코드에 토큰·비밀번호 없음.

## 파일
| 파일 | 설명 |
|---|---|
| `index.html` | 앱 본체 (PWA 메타·설치 버튼·서비스워커 등록 포함) |
| `manifest.json` | 앱 이름 `먼데이 메모장` / 짧은 이름 `먼데이 메모`, standalone, 테마 색 |
| `sw.js` | **네트워크 우선** 서비스워커 — 온라인이면 항상 최신판, 오프라인일 때만 캐시 fallback. `api.monday.com`은 절대 캐싱하지 않음 |
| `icon-192.png` · `icon-512.png` · `icon-maskable-512.png` · `apple-touch-icon.png` · `favicon-32.png` | 앱 아이콘 (종이 메모지 + 주황 포인트) |
| `staticwebapp.config.json` | Azure Static Web Apps 보안 헤더(CSP 등) + `sw.js`·`manifest.json`·`index.html` no-cache |

## 팀원 설치 (2분)
1. Chrome/Edge에서 <https://monday.haebollag.com> 열기
2. 주소창 오른쪽 **설치 아이콘** 클릭 (또는 ⋮ → **앱 설치** / 설정 화면의 **앱으로 설치** 버튼)
3. 시작 메뉴·작업 표시줄·바탕화면에 생긴 **먼데이 메모** 아이콘으로 실행
4. 설정에서 **토큰 발급 페이지 바로 열기 ↗** → **보기/복사** → 붙여넣고 **저장·연결** (3초)
5. (선택) Windows: `Win+R` → `shell:startup` → 먼데이 메모 바로가기를 넣으면 PC 켤 때 자동 실행

## 동작 요약
- 평일 09:00~18:00 1분마다(30초/1분/2분/5분 선택), 야간·주말 30분마다 1회
- 새 배정·상태/마감일/우선순위/제목 변경 감지 → OS 알림 + 토스트 + 탭 제목 `🔴 (N)` + 알림음
- 오프라인일 때는 마지막으로 보던 작업 목록을 그대로 보여 주고, 재연결되면 자동 갱신
- 상단 헤더 왼쪽(설정 화면에서는 `설정` 제목 옆)에 **`‹ 업무 포털`** 필 버튼 → `https://work.haebollag.com` 같은 창 이동. finance·hr 앱과 같은 톤·크기(12.5px, 높이 32px, 터치 영역 약 44px)
- **좁은 가로폭 대응**: 창을 가로 240px까지 줄여도 넘침·가로 스크롤 없이 보이도록 단계별 미디어 쿼리(420/360/340/300/260px) — 340px 이하에서는 갱신 시각을 숨기고 포털 필을 `‹ 포털`로 줄이며, 420px 이하에서는 카드 메타(보드·날짜·상태·우선순위)가 줄바꿈되고 필터 칩은 가로 스크롤(스크롤바 숨김). 820px 이상 PC 화면에서는 메모장 열을 760px로 잡아 가운데 정렬

## 업데이트 방법
`main`에 푸시하면 GitHub Actions(`Azure Static Web Apps CI/CD`)가 Azure Static Web App `monday-memo`로 자동 배포합니다.
서비스워커가 네트워크 우선이라 다음 접속/새로고침에 바로 최신판으로 바뀝니다.
