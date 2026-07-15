// 뱃지 정의(§12.6). 단일 배열, kind는 내부 구분용(UI 계층 없음).
// kind: 'challenge' | 'habit' | 'hidden'. 히든은 획득 전 목록에서 '???'로 표시.
export const BADGES = [
  { id: 'tree_first', name: '첫 뿌리내림', icon: '🌱', kind: 'challenge', desc: '나무 자세 10초 성공' },
  { id: 'tree_60', name: '흔들리지 않는 나무', icon: '🌳', kind: 'challenge', desc: '나무 자세 장시간 유지', graded: true },
  { id: 'streak_7', name: '7일 연속', icon: '🔥', kind: 'habit', desc: '7일 연속 운동' },
  { id: 'symmetry_95', name: '완벽한 균형', icon: '⚖️', kind: 'hidden', desc: '평균 안정도 95% 이상으로 30초+' },
]

export const BADGE_BY_ID = Object.fromEntries(BADGES.map((b) => [b.id, b]))

// tree_60 등급: 동(30초) / 은(60초) / 금(120초). 유지 시간이 큰 등급부터 매칭.
export const TREE60_GRADES = [
  { grade: '금', sec: 120, color: '#f5c542' },
  { grade: '은', sec: 60, color: '#c9d2dc' },
  { grade: '동', sec: 30, color: '#cd7f4a' },
]

export function tree60Grade(sec) {
  return TREE60_GRADES.find((g) => sec >= g.sec) || null
}
