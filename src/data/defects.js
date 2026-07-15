// 결함 이벤트 정의 (§7). 좌표계 = 이미지 원본 픽셀(512×512).
// 압력 센서로 감지 가능한 결함만 다룬다(§1): 접촉점 이동·체중 배분·좌우 대칭.
// heatmap.target: 접촉점 key 또는 부분일치 토큰('foot','arm','toe') 또는 'all'.
export const DEFECTS = [
  {
    id: 'squat_weight_left',
    exercise: 'squat',
    label: '체중이 왼쪽으로 쏠림',
    detect: '양 발 접촉 압력 중심이 좌측으로 이동(좌 > 우)',
    overlay: {
      image: '3D스쿼트2',
      region: { shape: 'ellipse', cx: 195, cy: 400, rx: 58, ry: 90 },
      arrow: { dir: 'right', x: 250, y: 345 },
    },
    heatmap: { target: 'left_foot', dir: 'left' },
    balance: [62, 38],
    audio: 'cue_squat_right.mp3',
    text: '오른발에 체중을 더 실으세요',
    recoverSec: 4,
  },
  {
    id: 'squat_weight_toe',
    exercise: 'squat',
    label: '체중이 발끝으로 쏠림',
    detect: '발 앞부분 압력 증가, 뒤꿈치 접촉 압력 감소',
    overlay: {
      image: '3D스쿼트2',
      region: { shape: 'ellipse', cx: 225, cy: 452, rx: 105, ry: 32 },
      arrow: { dir: 'down', x: 200, y: 395 },
    },
    heatmap: { target: 'foot', dir: 'up' },
    balance: [51, 49],
    audio: 'cue_squat_heel.mp3',
    text: '뒤꿈치에 체중을 실으세요',
    recoverSec: 4,
  },
  {
    id: 'lunge_balance_right',
    exercise: 'lunge',
    label: '균형이 오른쪽으로 무너짐',
    detect: '앞발(오른쪽) 접촉 압력 편중, 좌우 대칭 붕괴',
    overlay: {
      image: '3D런지2',
      region: { shape: 'ellipse', cx: 340, cy: 360, rx: 62, ry: 95 },
      arrow: { dir: 'left', x: 330, y: 300 },
    },
    heatmap: { target: 'front_foot', dir: 'right' },
    balance: [38, 62],
    audio: 'cue_lunge_left.mp3',
    text: '왼쪽으로 균형을 잡으세요',
    recoverSec: 4,
  },
  {
    id: 'lunge_knee_forward',
    exercise: 'lunge',
    label: '앞무릎이 발끝보다 전진',
    detect: '앞발 압력 중심이 발끝 쪽으로 이동(무릎 전방 이동 추정)',
    overlay: {
      image: '3D런지2',
      region: { shape: 'ellipse', cx: 362, cy: 328, rx: 48, ry: 48 },
      arrow: { dir: 'left', x: 335, y: 328 },
    },
    heatmap: { target: 'front_foot', dir: 'up' },
    balance: [50, 50],
    audio: 'cue_lunge_knee.mp3',
    text: '앞무릎을 뒤로 당기세요',
    recoverSec: 4,
  },
  {
    id: 'plank_arm_out',
    exercise: 'plank',
    label: '오른팔이 오른쪽으로 벗어남',
    detect: '오른 팔꿈치 접촉점이 기준 위치에서 우측 이탈',
    overlay: {
      image: '3D프랭크',
      region: { shape: 'ellipse', cx: 120, cy: 358, rx: 62, ry: 42 },
      arrow: { dir: 'left', x: 118, y: 358 },
    },
    heatmap: { target: 'right_arm', dir: 'right' },
    balance: [42, 58],
    audio: 'cue_plank_arm_left.mp3',
    text: '오른팔을 왼쪽으로 이동하세요',
    recoverSec: 4,
  },
  {
    id: 'plank_hip_high',
    exercise: 'plank',
    label: '엉덩이가 위로 들림',
    detect: '팔꿈치↔발끝 접촉 압력 비율 변화(엉덩이 상승 추정)',
    overlay: {
      image: '3D프랭크',
      region: { shape: 'ellipse', cx: 312, cy: 272, rx: 60, ry: 42 },
      arrow: { dir: 'down', x: 312, y: 250 },
    },
    heatmap: { target: 'toe', dir: 'up' },
    balance: [50, 50],
    audio: 'cue_plank_hip_down.mp3',
    text: '엉덩이를 낮춰 일직선을 만드세요',
    recoverSec: 4,
  },
]

export function defectsForExercise(exerciseId) {
  return DEFECTS.filter((d) => d.exercise === exerciseId)
}
