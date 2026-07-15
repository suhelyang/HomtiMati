// 압력 히트맵 시뮬레이션. 매트에 닿는 접촉점만 표시(§1: 공중 부위는 감지 안 함).
// 평상시 접촉점이 은은하게 요동, 결함(effect) 시 해당 접촉점이 이동·강조된다.
const CONTACTS = {
  squat: [
    { key: 'left_foot', x: 40, y: 74, label: '왼발' },
    { key: 'right_foot', x: 60, y: 74, label: '오른발' },
  ],
  lunge: [
    { key: 'front_foot', x: 58, y: 60, label: '앞발' },
    { key: 'back_foot', x: 42, y: 84, label: '뒷발' },
  ],
  plank: [
    { key: 'left_arm', x: 38, y: 30, label: '왼 팔꿈치' },
    { key: 'right_arm', x: 62, y: 30, label: '오른 팔꿈치' },
    { key: 'left_toe', x: 45, y: 86, label: '왼 발끝' },
    { key: 'right_toe', x: 55, y: 86, label: '오른 발끝' },
  ],
}

function shiftFor(dir) {
  return {
    left: { dx: -13, dy: 0 },
    right: { dx: 13, dy: 0 },
    up: { dx: 0, dy: -13 },
    down: { dx: 0, dy: 13 },
  }[dir] || { dx: 0, dy: 0 }
}

// effect = { target, dir } (결함 시). target: 접촉점 key, 부분일치 토큰('foot'…), '__first__', 'all'
function isHot(key, i, target) {
  if (!target) return false
  if (target === 'all') return true
  if (target === '__first__') return i === 0
  return key === target || key.includes(target)
}

export default function PressureHeatmap({ exercise, effect }) {
  const contacts = CONTACTS[exercise.id] || CONTACTS.squat

  return (
    <div className="heatmap">
      <div className="heatmap-grid" />
      {contacts.map((c, i) => {
        const hot = !!effect && isHot(c.key, i, effect.target)
        const s = hot ? shiftFor(effect.dir) : { dx: 0, dy: 0 }
        return (
          <div
            key={c.key}
            className={`heat-blob ${hot ? 'hot' : ''}`}
            style={{ left: `${c.x + s.dx}%`, top: `${c.y + s.dy}%`, animationDelay: `${i * 0.35}s` }}
          />
        )
      })}
      <span className="heatmap-title">압력 분포</span>
    </div>
  )
}
