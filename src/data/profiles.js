// 사용자 프로필. 모듈형 매트를 가정(家庭)에서 공유하는 시나리오.
// 키/몸무게/나이는 프로필 생성 시 입력해 저장된 값(매트가 측정한 값이 아님).
// 매트가 프로필 생성 시 측정하는 것은 발 크기·좌우 균형 기준선뿐(§1 정직한 감지 범위).
export const PROFILES = [
  { id: 'me', name: '나', emoji: '🧑', age: 24, height: 175, weight: 70 },
  { id: 'bro', name: '남동생', emoji: '👦', age: 20, height: 180, weight: 75 },
  { id: 'sis', name: '여동생', emoji: '👧', age: 17, height: 163, weight: 55 },
]
