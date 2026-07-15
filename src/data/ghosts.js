// 요가 도전 모드 고스트 기록(§12.4, §12.10). 하드코딩 시계열.
// 각 고스트는 (0,0)에서 시작해 endSec 시점에 finalScore로 끝나는 누적 점수 라인이다.
// 경신 판정 = '내 누적 점수 > finalScore'(§12.4, 같은 시점 비교 아님).
// 수치는 §12.10 대본 기준이며, 리허설에서 경신 타이밍이 어긋나면 여기 값을 조정한다.
// (초당 점수 = 난이도(1.0) × 안정도(%) 이므로 avgStability×endSec ≈ finalScore로 맞춘다.)

export const WINDOW_SEC = 90 // 그래프 고정 X축 창(§12.4). 진행 중 재조정 금지.

// 고스트 = 온라인 다른 사용자가 세운 랭킹 기록(user). 라벨에 누구·언제 기록인지 드러낸다.
export const GHOSTS = [
  {
    id: 'today',
    label: '오늘 1위',
    user: '지후',
    scope: '오늘',
    endSec: 25,
    finalScore: 2500,
    avgStability: 85,
    dash: false, // 실선
    color: '#f5a524',
  },
  {
    id: 'month',
    label: '이번 달 1위',
    user: '민준',
    scope: '최근 30일',
    endSec: 80,
    finalScore: 7400,
    avgStability: 93,
    dash: true, // 점선 (색 구분만으로는 프로젝터에서 뭉개짐 → 실선/점선 병행, §12.4)
    color: '#6f9bff',
  },
]

export const GHOST_BY_ID = Object.fromEntries(GHOSTS.map((g) => [g.id, g]))

// 그래프 Y축 상한: 30일 최고 최종 점수 × 1.15 고정(§12.4)
export const SCORE_Y_MAX = Math.max(...GHOSTS.map((g) => g.finalScore)) * 1.15
