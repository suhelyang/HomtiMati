import { GHOSTS, WINDOW_SEC, SCORE_Y_MAX } from '../data/ghosts.js'

// 누적 점수 타임라인(§12.4). SVG 직접 구현 — 차트 라이브러리 금지.
// X축 = 시간(0~90초 고정 창), Y축 = 누적 점수(안정도 아님). 라인은 최대 3개(내 기록 + 고스트 2).
const W = 900
const H = 460
const PAD = { l: 56, r: 20, t: 18, b: 34 }
const MINE_COLOR = '#4be0a8'
const PLOT_W = W - PAD.l - PAD.r
const PLOT_H = H - PAD.t - PAD.b

const X = (t) => PAD.l + (Math.min(t, WINDOW_SEC) / WINDOW_SEC) * PLOT_W
const Y = (s) => PAD.t + PLOT_H - (Math.min(s, SCORE_Y_MAX) / SCORE_Y_MAX) * PLOT_H

const X_TICKS = [0, 15, 30, 45, 60, 75, 90]

export default function ScoreTimeline({ samples, broken }) {
  const minePts = samples.map((p) => `${X(p.t).toFixed(1)},${Y(p.score).toFixed(1)}`).join(' ')
  const anyBroken = GHOSTS.some((g) => broken[g.id])

  return (
    <svg className="score-timeline" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      {/* 격자 + 축 */}
      {X_TICKS.map((t) => (
        <g key={t}>
          <line x1={X(t)} y1={PAD.t} x2={X(t)} y2={PAD.t + PLOT_H} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <text x={X(t)} y={H - 10} fill="rgba(255,255,255,0.4)" fontSize="18" textAnchor="middle">{t}s</text>
        </g>
      ))}
      <line x1={PAD.l} y1={PAD.t + PLOT_H} x2={PAD.l + PLOT_W} y2={PAD.t + PLOT_H} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
      <text x={PAD.l - 8} y={PAD.t + 6} fill="rgba(255,255,255,0.4)" fontSize="16" textAnchor="end">점수</text>

      {/* 고스트 라인 + 종료 마커(점 + 초 라벨) */}
      {GHOSTS.map((g) => {
        const dim = broken[g.id]
        const x2 = X(g.endSec)
        const y2 = Y(g.finalScore)
        return (
          <g key={g.id} opacity={dim ? 0.25 : 1} style={{ transition: 'opacity 0.4s' }}>
            <line
              x1={X(0)} y1={Y(0)} x2={x2} y2={y2}
              stroke={g.color} strokeWidth="3.5" strokeLinecap="round"
              strokeDasharray={g.dash ? '11 9' : undefined}
            />
            <circle cx={x2} cy={y2} r="6.5" fill={g.color} />
            <text x={x2 + 10} y={y2 - 6} fill={g.color} fontSize="19" fontWeight="700">{g.endSec}s</text>
          </g>
        )
      })}

      {/* 내 기록 라인 (굵은 주색, 경신 시 강조) */}
      <polyline
        points={minePts}
        fill="none"
        stroke={MINE_COLOR}
        strokeWidth={anyBroken ? 6 : 5}
        strokeLinejoin="round"
        strokeLinecap="round"
        style={anyBroken ? { filter: 'drop-shadow(0 0 6px rgba(75,224,168,0.7))' } : undefined}
      />

      {/* 범례 */}
      <Legend />
    </svg>
  )
}

function Legend() {
  const rows = [
    { color: MINE_COLOR, dash: false, label: '내 기록', w: 6 },
    // 고스트는 온라인 다른 사용자 기록 → "라벨 · 이름" 으로 누구 기록인지 표기
    ...GHOSTS.map((g) => ({ color: g.color, dash: g.dash, label: `${g.label} · ${g.user}`, w: 3.5 })),
  ]
  const lx = PAD.l + 14
  const ly = PAD.t + 10
  return (
    <g>
      <text x={lx} y={ly} fill="rgba(255,255,255,0.5)" fontSize="15" fontWeight="700">🌐 온라인 랭커 기록</text>
      {rows.map((r, i) => {
        const y = ly + 22 + i * 25
        return (
          <g key={r.label}>
            <line
              x1={lx} y1={y} x2={lx + 34} y2={y}
              stroke={r.color} strokeWidth={r.w} strokeLinecap="round"
              strokeDasharray={r.dash ? '8 6' : undefined}
            />
            <text x={lx + 44} y={y + 6} fill="rgba(255,255,255,0.82)" fontSize="18" fontWeight="600">{r.label}</text>
          </g>
        )
      })}
    </g>
  )
}
