// 운동 정의: 카드 목록, 세트/횟수, 이미지 매핑
// 이미지는 public/poses/ 의 PNG 파일명(확장자 제외 기준)을 참조한다.

// 운동 방식(모드). 프로필 선택 후 모드를 먼저 고르고, 모드가 열 수 있는 카테고리를 결정한다.
// - 대결 모드: 기록·경쟁 중심 → 요가(나무 자세 도전)만 개방
// - 운동 모드: 자세 교정 중심의 일반 운동 → 헬스만 개방
export const MODES = [
  { id: 'challenge', label: '대결 모드', icon: '🏆', tagline: '기록에 도전하고 경쟁해요', categories: ['yoga'] },
  { id: 'simple', label: '운동 모드', icon: '💪', tagline: '자세를 교정하며 운동해요', categories: ['fitness'] },
]
export const MODE_BY_ID = Object.fromEntries(MODES.map((m) => [m.id, m]))

// 카테고리 개방 여부는 모드에 종속된다(정적 enabled 없음).
export const CATEGORIES = [
  { id: 'yoga', label: '요가' },
  { id: 'pilates', label: '필라테스' },
  { id: 'fitness', label: '헬스' },
]

export function categoryEnabled(mode, categoryId) {
  return !!mode?.categories?.includes(categoryId)
}

// 반복 운동은 poseImages 를 1↔2 로 주기 전환, 유지 운동(plank)은 단일 이미지.
// cardImage: 운동을 한눈에 알아볼 수 있는 3D 포즈 이미지(선택 카드용).
// cardBg: 해당 이미지의 배경색(밝은 회색). 카드 타일 배경을 이 색으로 맞춰 경계를 없앤다.
export const EXERCISES = [
  {
    id: 'squat',
    name: '스쿼트',
    category: 'fitness',
    enabled: true,
    muscleImage: '스쿼트0',
    poseImages: ['3D스쿼트1', '3D스쿼트2'],
    cardImage: '3D스쿼트2',
    cardBg: '#eff0f0',
    tags: ['대퇴사두', '둔근'],
    type: 'rep', // 'rep' | 'hold'
    sets: 3,
    repsPerSet: 10,
    met: 5.0, // 소모 칼로리 추정용(운동 강도 계수)
  },
  {
    id: 'lunge',
    name: '런지',
    category: 'fitness',
    enabled: true,
    muscleImage: '런지0',
    poseImages: ['3D런지1', '3D런지2'],
    cardImage: '3D런지2',
    cardBg: '#e6e7e9',
    tags: ['대퇴사두', '둔근'],
    type: 'rep',
    sets: 3,
    repsPerSet: 8,
    met: 4.0,
  },
  {
    id: 'plank',
    name: '플랭크',
    category: 'fitness',
    enabled: true,
    muscleImage: '프랭크0',
    poseImages: ['3D프랭크'],
    cardImage: '3D프랭크',
    cardBg: '#e2e3e6',
    tags: ['복근', '척추기립근'],
    type: 'hold',
    sets: 3,
    holdSec: 30,
    met: 3.3,
  },
  // 잠긴 운동들 (스크롤로 다양한 운동이 보이도록). 3단계 이후 순차 활성화 예정.
  { id: 'pushup', name: '푸시업', category: 'fitness', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['가슴', '삼두'] },
  { id: 'bridge', name: '브릿지', category: 'fitness', enabled: false, muscleImage: '런지0', cardImage: '런지0', cardBg: '#fcfcfc', tags: ['둔근', '햄스트링'] },
  { id: 'deadbug', name: '데드버그', category: 'fitness', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['코어'] },
  { id: 'sidelunge', name: '사이드런지', category: 'fitness', enabled: false, muscleImage: '런지0', cardImage: '런지0', cardBg: '#fcfcfc', tags: ['내전근', '둔근'] },
  { id: 'calfraise', name: '카프레이즈', category: 'fitness', enabled: false, muscleImage: '스쿼트0', cardImage: '스쿼트0', cardBg: '#fcfcfc', tags: ['종아리'] },
  { id: 'hipthrust', name: '힙쓰러스트', category: 'fitness', enabled: false, muscleImage: '런지0', cardImage: '런지0', cardBg: '#fcfcfc', tags: ['둔근'] },
  { id: 'stepup', name: '스텝업', category: 'fitness', enabled: false, muscleImage: '스쿼트0', cardImage: '스쿼트0', cardBg: '#fcfcfc', tags: ['대퇴사두', '둔근'] },
  { id: 'wallsit', name: '월싯', category: 'fitness', enabled: false, muscleImage: '스쿼트0', cardImage: '스쿼트0', cardBg: '#fcfcfc', tags: ['대퇴사두'] },
  { id: 'superman', name: '슈퍼맨', category: 'fitness', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['척추기립근'] },
  { id: 'crunch', name: '크런치', category: 'fitness', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['복근'] },
  { id: 'jumpingjack', name: '점핑잭', category: 'fitness', enabled: false, muscleImage: '스쿼트0', cardImage: '스쿼트0', cardBg: '#fcfcfc', tags: ['전신', '유산소'] },
  { id: 'mtclimber', name: '마운틴클라이머', category: 'fitness', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['코어', '유산소'] },
  { id: 'burpee', name: '버피', category: 'fitness', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['전신', '유산소'] },

  // ── 요가 (§12) ─────────────────────────────────────────────
  // 나무 자세만 활성. type 'challenge' → 도전 모드 화면(ChallengeWorkout)으로 진입한다.
  {
    id: 'tree',
    name: '나무 자세',
    category: 'yoga',
    enabled: true,
    type: 'challenge',
    muscleImage: '나무0', // 없으면 카드는 텍스트 태그만(§12.2)
    poseImages: ['3D나무1'],
    cardImage: '3D나무1',
    cardBg: '#eef0f1',
    tags: ['균형', '종아리', '코어'],
    met: 2.5,
  },
  // 잠긴 요가 카드 (그리드 채움용). 썸네일은 중립 다이어그램 재사용.
  { id: 'warrior', name: '전사 자세', category: 'yoga', enabled: false, muscleImage: '런지0', cardImage: '런지0', cardBg: '#fcfcfc', tags: ['하체', '균형'] },
  { id: 'triangle', name: '삼각 자세', category: 'yoga', enabled: false, muscleImage: '런지0', cardImage: '런지0', cardBg: '#fcfcfc', tags: ['측면', '유연성'] },
  { id: 'downdog', name: '다운독', category: 'yoga', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['전신', '유연성'] },
  { id: 'cobra', name: '코브라', category: 'yoga', enabled: false, muscleImage: '프랭크0', cardImage: '프랭크0', cardBg: '#fcfcfc', tags: ['척추', '복부'] },
  { id: 'pigeon', name: '비둘기 자세', category: 'yoga', enabled: false, muscleImage: '런지0', cardImage: '런지0', cardBg: '#fcfcfc', tags: ['고관절'] },
  { id: 'chair', name: '의자 자세', category: 'yoga', enabled: false, muscleImage: '스쿼트0', cardImage: '스쿼트0', cardBg: '#fcfcfc', tags: ['하체', '코어'] },
]

export function getExercise(id) {
  return EXERCISES.find((e) => e.id === id)
}

// 이미지 경로 헬퍼: BASE_URL 기준 상대경로 (한글 파일명 인코딩 포함)
export function poseSrc(name) {
  return `${import.meta.env.BASE_URL}poses/${encodeURIComponent(name)}.png`
}
