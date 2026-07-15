import { useState } from 'react'
import { poseSrc } from '../data/exercises.js'

// PNG 위에 SVG 오버레이(결함 표시)를 겹친다.
// 좌표계 = 이미지 원본 픽셀(viewBox). CoordPicker와 동일 기준이라 측정값을 그대로 사용.
export default function PoseOverlay({ image, region, arrow, active = true, pulse = true }) {
  const [nat, setNat] = useState(null)

  return (
    <div
      className="pose-overlay-wrap"
      style={nat ? { aspectRatio: `${nat.w} / ${nat.h}` } : undefined}
    >
      <img
        className="pose-overlay-img"
        src={poseSrc(image)}
        alt=""
        onLoad={(e) => setNat({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
      />
      {nat && active && (
        <svg
          className="pose-overlay-svg"
          viewBox={`0 0 ${nat.w} ${nat.h}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {region?.shape === 'ellipse' && (
            <ellipse
              cx={region.cx}
              cy={region.cy}
              rx={region.rx}
              ry={region.ry}
              className={`overlay-region ${pulse ? 'pulse' : ''}`}
            />
          )}
          {arrow && <OverlayArrow {...arrow} viewW={nat.w} />}
        </svg>
      )}
    </div>
  )
}

// 방향 화살표. arrow = { dir: 'left'|'right'|'up'|'down', x, y } (이미지 픽셀 좌표)
function OverlayArrow({ dir, x, y, viewW }) {
  const len = viewW * 0.18
  const head = viewW * 0.055
  const sw = Math.max(4, viewW * 0.02)
  const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir] || [1, 0]
  const x2 = x + d[0] * len
  const y2 = y + d[1] * len
  const perp = [-d[1], d[0]]
  const bx = x2 - d[0] * head
  const by = y2 - d[1] * head
  const p1 = `${bx + perp[0] * head * 0.75},${by + perp[1] * head * 0.75}`
  const p2 = `${bx - perp[0] * head * 0.75},${by - perp[1] * head * 0.75}`

  return (
    <g className="overlay-arrow">
      <line x1={x} y1={y} x2={x2} y2={y2} strokeWidth={sw} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p1} ${p2}`} />
    </g>
  )
}
