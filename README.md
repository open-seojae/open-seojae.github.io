# 열린서재 (Open Shelf Library)

저작권이 만료된 한국 근현대 문학 **17편의 원문 전문**을 전자책 리더로 읽고,
현대 도서 **98권의 3줄 요약·핵심 인사이트·독서 가이드**와 **공공 전자도서관 무료 대출 링크**로 이어 주는 정적 웹사이트입니다.

- 빌드 도구·프레임워크·외부 CDN·외부 폰트 없음 (파일 3개 + 데이터 1개, 순수 HTML/CSS/JS)
- 서버·DB·추적 스크립트 없음. 찜/진행률은 브라우저 `localStorage`에만 저장
- 390px(모바일) ~ 1280px(데스크톱) 반응형
- 도서 115권 (고전 전문 17편 · 요약 98권), 8개 분류 필터, 추천 서가 8권
- **이 책 무료로 빌릴 곳 찾기**: 목록에 없는 책 제목도 6개 기관(국립중앙도서관·책이음·도서관 정보나루·교보문고 전자도서관·서울도서관·경기도사이버도서관) 검색으로 바로 연결

## 구성

```
library_site/
├── index.html              화면 구조 (히어로·서가·리더·요약 시트·푸터)
├── assets/
│   ├── style.css           디자인 시스템(아이보리/딥그린), 반응형, 리더 테마
│   └── app.js              렌더링·검색·필터·리더·책갈피 (바닐라 JS)
├── data/
│   ├── library.js          도서 데이터 (window.LIBRARY) ← 생성 파일
│   ├── sources.json        원문 추출 결과 (문단/행 단위)
│   └── raw/cache.json      위키문헌 API 응답 캐시 (재빌드용)
├── build/
│   ├── extract_sources.py  위키문헌에서 원문 수집·정리
│   ├── build_site_data.py  소개·요약 + 원문 → data/library.js
│   └── test_site.py        로컬 서버 + Playwright 검증/스크린샷
├── shots/                  검증 스크린샷
├── SOURCES.md              수록 원문 출처·라이선스 근거
└── README.md
```

## 로컬에서 보기

```bash
cd library_site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

`index.html`을 파일로 직접 열어도 대부분 동작하지만, 브라우저에 따라 `localStorage`가 제한될 수 있어 로컬 서버 사용을 권합니다.

## 배포

### GitHub Pages
```bash
cd library_site
git init && git add . && git commit -m "열린서재"
git remote add origin https://github.com/<계정>/<저장소>.git
git push -u origin main
```
저장소 Settings → Pages → Source: `Deploy from a branch` → Branch `main` / `/ (root)` 선택.
(서브 경로로 배포해도 모든 경로가 상대 경로라 그대로 동작합니다.)

### Cloudflare Pages
- 프레임워크 프리셋: **None**
- 빌드 명령: 없음
- 빌드 출력 디렉터리: `library_site` (저장소 루트에 두었다면 `/`)

## 데이터 갱신

원문을 다시 받아오거나 도서를 추가할 때:

```bash
cd library_site/build
python3 extract_sources.py     # 위키문헌에서 원문 수집(캐시 사용, 없으면 재요청)
python3 build_site_data.py     # data/library.js 재생성
python3 test_site.py           # 콘솔 오류 0건 + 스크린샷 검증 (Playwright 필요)
```

- 원문 추가: `extract_sources.py`의 `NOVELS` / `YOON_POEMS` 등 목록에 문서명 추가
- 소개·요약 추가: `build_site_data.py`의 `FULL_META`, `POETRY_META`, `SUMMARIES`에 항목 추가
- 요약 도서는 `S(...)` 형식(제목, 저자, 연도, 분류, 장르, 한 줄 소개, 세 줄 요약, 인사이트 3개, 대표 문장, 인용/정리 구분, 태그)

## 화면 기능

| 기능 | 설명 |
|---|---|
| 검색 | 제목·작가·태그·소개·요약문까지 부분 일치 검색 (`/` 키로 포커스) |
| 분류 필터 | 전체 / 고전 전문 읽기 / 명작 요약·대출연결 / 시·수필 / 인문·자기계발 |
| 전자책 리더 | 글자 크기 3단계, 배경 3종(라이트·세피아·다크), 읽기 진행률, 이어 읽기, 출처 표기 |
| 내 서재 | 찜한 책 · 읽는 중 · 완독 (localStorage, 기기별 저장) |
| 요약 시트 | 세 줄 요약, 핵심 인사이트 3개, 대표 문장, 도서관 3곳 대출 링크 |

## 저작권 원칙

- **고전 전문**: 저작권 보호기간이 만료된 작품만 수록했습니다. 작품별 출처와 라이선스는 [SOURCES.md](SOURCES.md)와 각 작품 리더 하단에 표기했습니다.
- **현대 도서**: 요약·인사이트는 직접 작성했고, 대표 문장은 짧은 인용 또는 요약임을 구분해 표기했습니다. 원문은 게재하지 않습니다.
- **시편 현대어 표기**: 김소월·한용운 일부 시편은 위키문헌의 현대어 표기를 사용했으며 CC BY-SA 4.0 출처를 표기했습니다.
- **도서관 링크**: 국립중앙도서관 통합검색, 서울도서관 전자도서관, 경기도사이버도서관 공식 주소만 사용합니다.

## 검증 결과

`build/test_site.py` 실행 결과(2026-12-03):

- 콘솔 오류·경고 **0건**, 페이지 예외 **0건** (1280px·390px 모두)
- 1280px·390px 모두 가로 스크롤 없음(오버플로 0), 모바일 2열 그리드(170.5px × 2)
- 검색 `김유정` → 2건 / 없는 검색어 → 0건 + 안내 화면 + 초기화 동작
- 필터: 전체 27 · 고전 전문 11 · 요약 16 · 시·수필 4 · 인문·자기계발 10
- 리더: 글자 크기 17.5px ↔ 20.5px, 테마 라이트→세피아 전환, 하단까지 스크롤 시 진행률 100%
- 이어 읽기: 49%에서 닫고 다시 열면 49% 지점 복원, 카드에 ‘49% 읽음’ 표시
- 찜 후 새로고침해도 내 서재 1권 유지(localStorage)
- 요약 시트: 세 줄 요약·인사이트·대출 링크 3건(국립중앙도서관 검색 URL에 제목 파라미터 포함)
- 외부 네트워크 요청 0건 — index.html·style.css·app.js·library.js 4개 파일만 로드

## 스크린샷

| 파일 | 내용 |
|---|---|
| `shots/main-1280.png` | 메인(데스크톱 1280) |
| `shots/reader-1280.png` | 전자책 리더 — 동백꽃 |
| `shots/loan-1280.png` | 요약 시트 + 공공도서관 대출 링크 |
| `shots/main-390.png` | 메인(모바일 390) |
| `shots/shelf-390.png` | 모바일 서가 카드 |
| `shots/reader-390.png` | 모바일 리더 |
| `shots/overview-full-1280.png` | 전체 페이지 캡처 |
| `shots/test/` | 반복 검증용 캡처 |
