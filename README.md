# 조립식 스마트 요가매트 — 디스플레이 시연 웹 데모

대학 팀 프로젝트 **조립식 스마트 요가매트**(압력 센서 기반 개인 웰니스 제품)의
**디스플레이 패널 화면**이 어떻게 동작하는지 보여주는 발표용 인터랙티브 웹 데모입니다.

실제 센서 없이 Wizard of Oz 방식으로 동작합니다: 미리 스크립트된 시나리오를 재생하고,
발표자가 화면 **바깥**의 "센서 입력 시뮬레이터"에서 결함을 주입해 센서 입력을 흉내 냅니다.
모든 이미지·음성은 정적 파일이라 **네트워크 없이도 완전히 동작**합니다.

- 기술 스택: Vite + React (JavaScript), 백엔드 없음, 100% 정적 빌드
- 데모 스테이지: **1280×960 (4:3)** 고정 비율을 뷰포트에 맞춰 스케일 (데스크톱/빔프로젝터 기준)
- 자세한 설계 원칙은 [`CLAUDE.md`](./CLAUDE.md) 참고

## 화면 흐름

```
프로필 선택 → 모드 선택 ┬ 대결 모드 → 요가 → 나무 자세 → 준비 → 도전 → 도전 결과
     │                └ 운동 모드 → 헬스 → 운동 선택 → 준비 → 운동 ⇄ 휴식 → 결과
     └ 프로필 생성 → 신체 측정(측정 자세 2종 + 실시간 압력 스캔 연출)
```

- **모드 선택**: 프로필 다음 단계. `대결 모드`(요가만 개방) / `운동 모드`(헬스만 개방).
  나머지 카테고리는 해당 모드에서 잠금.

- 결함 주입: 운동 화면에서 프레임 바깥 시뮬레이터의 결함 버튼 → 오버레이·히트맵·게이지·배너·음성이
  동시에 반응하고, 4초 뒤 자동으로 "좋습니다" 복귀 (결함 중 횟수 카운트 정지)
- 시연 편의: "운동 마침 가정"(현재 세트 즉시 완료), 운동 중 일시정지/중단

## 요가 도전 모드 (나무 자세)

압력 센서가 정직하게 잴 수 있는 것(접촉점·지속 시간·압력중심 흔들림)만 게임화한
**시간 도전 모드**입니다. 자세한 설계는 [`CLAUDE.md` §12](./CLAUDE.md) 참고.

- **누적 점수 타임라인**: 내 실시간 점수 곡선 + 고스트 2선(오늘/30일 최고, 실선/점선) 위에
  내 곡선이 고스트 최종 점수를 넘으면 "기록 경신!" 연출 (SVG 직접 구현, 차트 라이브러리 없음)
- **점수 엔진**: `performance.now()` 기반·10Hz·상태 머신. 안정도 70% 미만이면 점수 적립 정지(⏸)
- **결함 주입(시뮬레이터)**: `흔들림 발생`(안정도 하락 + 지지발 오버레이 + 교정 음성, 4초 자동 안정),
  `반대발 내려놓음`(접촉점 2개 감지 → 도전 종료)
- **뱃지**: 첫 뿌리내림(10초) / 흔들리지 않는 나무(동30·은60·금120초) / 7일 연속 / 완벽한 균형(히든).
  획득 시 우하단 순차 토스트, 음성 우선순위(교정 > 경신 > 뱃지)
- **8배속 토글**: 리허설용. 시뮬레이터 영역에만 있고 제품 UI는 오염시키지 않음
  (경과 시간·점수·고스트에 동일 적용)
- **도전 결과**: 지표 카드 / 타임라인 리플레이 / 획득 뱃지 / 주간 리그(내 점수로 순위) / 다음 목표

## 실행 방법

### 사전 준비 — Node.js
Node.js 18+ 필요. 없으면 설치:
```powershell
winget install OpenJS.NodeJS.LTS
```
(설치 후 터미널을 새로 열어 PATH 반영)

### 개발 서버
```bash
npm install
npm run dev
```
브라우저에서 안내되는 주소(예: http://localhost:5173) 접속.
소리는 **첫 클릭 이후**부터 재생됩니다(브라우저 자동재생 정책).

### 프로덕션 빌드 / 미리보기
```bash
npm run build      # dist/ 생성
npm run preview    # 빌드 결과 로컬 미리보기
```

## 배포 (GitHub → Vercel)

1. GitHub에 새 저장소를 만들고 이 프로젝트를 푸시합니다.
   ```bash
   git remote add origin https://github.com/<계정>/<저장소>.git
   git push -u origin main
   ```
2. [Vercel](https://vercel.com)에서 **New Project → 해당 GitHub 저장소 Import**.
   - Framework Preset: **Vite** (자동 감지)
   - Build Command: `npm run build` · Output Directory: `dist` (기본값 그대로)
   - 별도 환경변수·서버 설정 없음
3. **커스텀 도메인 연결** (`ht.suhelstudy.com`)
   - Vercel 프로젝트 → **Settings → Domains → Add** 에 `ht.suhelstudy.com` 입력
   - 도메인 DNS(예: 가비아/Cloudflare 등)에 Vercel이 안내하는 **CNAME** 레코드 추가
     (일반적으로 `ht` → `cname.vercel-dns.com`)
   - DNS 전파 후 자동으로 HTTPS 인증서 발급

> `vite.config.js`의 `base: './'` 로 자산 경로가 상대경로라 루트 도메인 배포에 그대로 동작합니다.
> 경로 기반 라우팅이 없어(화면 전환은 상태 기반, 개발 도구만 `#/dev/coords` 해시) 별도 SPA 리라이트 설정이 필요 없습니다.

## 개발 도우미 — CoordPicker

오버레이 좌표 측정기: 주소창에 `<주소>/#/dev/coords`
- 이미지 선택 → 클릭(중심)·드래그(타원 반지름)·화살표 지정 → `defects.js` 형식 JSON 복사
- PoseOverlay와 동일한 좌표계(이미지 원본 픽셀)를 사용

## 음성 파일

`public/audio/` 의 mp3를 코드가 자동 재생합니다(파일이 없으면 콘솔 로그로 대체 → **없어도 데모는 정상 동작**).
대사·파일 목록은 커밋 이력의 대본 문서 또는 `src/data/defects.js`(결함 큐)와
각 화면의 `play(...)` 호출을 참고하세요.

요가 도전 모드용으로 **아직 없는** mp3 (팀이 추가하면 자동 재생됩니다):
`cue_tree_focus.mp3`("시선을 한 점에 고정하세요"), `record_broken.mp3`("오늘 최고 기록을 경신했습니다"),
`record_broken_month.mp3`("이번 달 최고 기록을 경신했습니다"), `challenge_end.mp3`("도전이 종료되었습니다"),
`badge.mp3`(획득 효과음, 선택).

## 폴더 구조 (요약)

```
src/
├── App.jsx              # 상태 기반 화면 라우팅 + 결함 이벤트 라이프사이클 + 도전 모드 배선
├── screens/             # 각 화면 (ProfileSelect, BodyScan, Workout, Result,
│                        #          ChallengeWorkout, ChallengeResult 등)
├── components/          # DisplayFrame, PoseOverlay, PressureHeatmap, BalanceGauge, Ring,
│                        #          InjectPanel, ScoreTimeline(도전 그래프), BadgeToast
├── data/                # exercises.js, defects.js, profiles.js, ghosts.js(고스트), badges.js
├── hooks/               # useStageScale, useToast, useAudio,
│                        #          useChallengeEngine(점수 엔진), useChallengeAudio(음성 우선순위), useBadgeQueue
└── dev/                 # CoordPicker (개발용 좌표 측정기)
public/
├── poses/               # 자세/근육/측정 이미지 PNG (요가: 3D나무1.png)
└── audio/               # 안내·결함 큐 음성 mp3
```
