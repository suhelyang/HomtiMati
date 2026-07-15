import { useRef, useState } from 'react'
import { poseSrc } from '../data/exercises.js'

// 개발용 좌표 측정기 (#/dev/coords). 발표 UI엔 노출 안 함.
// PoseOverlay와 동일한 좌표계(이미지 원본 픽셀)를 사용 → 측정값을 defects.js에 그대로 붙여넣기.
const IMAGES = ['3D스쿼트1', '3D스쿼트2', '3D런지1', '3D런지2', '3D프랭크']
const DIRS = ['left', 'right', 'up', 'down']

export default function CoordPicker() {
  const [image, setImage] = useState(IMAGES[0])
  const [nat, setNat] = useState(null)
  const [mode, setMode] = useState('region') // 'region' | 'arrow'
  const [region, setRegion] = useState(null) // {cx,cy,rx,ry}
  const [arrow, setArrow] = useState(null) // {dir,x,y}
  const [dir, setDir] = useState('left')
  const [copied, setCopied] = useState(false)
  const dragRef = useRef(null)
  const svgRef = useRef(null)

  const getPoint = (e) => {
    const r = svgRef.current.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / r.width) * nat.w)
    const y = Math.round(((e.clientY - r.top) / r.height) * nat.h)
    return {
      x: Math.max(0, Math.min(nat.w, x)),
      y: Math.max(0, Math.min(nat.h, y)),
    }
  }

  const onDown = (e) => {
    if (!nat) return
    const p = getPoint(e)
    if (mode === 'region') {
      dragRef.current = p
      setRegion({ cx: p.x, cy: p.y, rx: 0, ry: 0 })
    } else {
      setArrow({ dir, x: p.x, y: p.y })
    }
  }

  const onMove = (e) => {
    if (mode !== 'region' || !dragRef.current) return
    const p = getPoint(e)
    const s = dragRef.current
    setRegion({ cx: s.x, cy: s.y, rx: Math.abs(p.x - s.x), ry: Math.abs(p.y - s.y) })
  }

  const onUp = () => {
    dragRef.current = null
  }

  const json = buildJson(image, region, arrow)

  const copy = () => {
    navigator.clipboard?.writeText(json).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    })
  }

  return (
    <div className="coordpicker">
      <div className="cp-toolbar">
        <label>
          이미지{' '}
          <select value={image} onChange={(e) => { setImage(e.target.value); setRegion(null); setArrow(null); setNat(null) }}>
            {IMAGES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <div className="cp-modes">
          <button className={mode === 'region' ? 'on' : ''} onClick={() => setMode('region')}>타원(region)</button>
          <button className={mode === 'arrow' ? 'on' : ''} onClick={() => setMode('arrow')}>화살표(arrow)</button>
        </div>
        {mode === 'arrow' && (
          <label>
            방향{' '}
            <select value={dir} onChange={(e) => { setDir(e.target.value); setArrow((a) => (a ? { ...a, dir: e.target.value } : a)) }}>
              {DIRS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
        )}
        <button onClick={() => { setRegion(null); setArrow(null) }}>초기화</button>
        {nat && <span className="cp-nat">원본 {nat.w}×{nat.h}</span>}
      </div>

      <div className="cp-main">
        <div className="cp-stage" style={nat ? { aspectRatio: `${nat.w} / ${nat.h}` } : undefined}>
          <img
            className="cp-img"
            src={poseSrc(image)}
            alt=""
            draggable={false}
            onLoad={(e) => setNat({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
          />
          {nat && (
            <svg
              ref={svgRef}
              className="cp-svg"
              viewBox={`0 0 ${nat.w} ${nat.h}`}
              preserveAspectRatio="xMidYMid meet"
              onMouseDown={onDown}
              onMouseMove={onMove}
              onMouseUp={onUp}
              onMouseLeave={onUp}
            >
              {region && (
                <ellipse cx={region.cx} cy={region.cy} rx={region.rx} ry={region.ry} className="overlay-region pulse" />
              )}
              {region && <circle cx={region.cx} cy={region.cy} r={Math.max(3, nat.w * 0.008)} fill="#fff" />}
              {arrow && <PreviewArrow {...arrow} viewW={nat.w} />}
            </svg>
          )}
        </div>

        <div className="cp-output">
          <div className="cp-readout">
            {region && <div>region: cx={region.cx} cy={region.cy} rx={region.rx} ry={region.ry}</div>}
            {arrow && <div>arrow: dir={arrow.dir} x={arrow.x} y={arrow.y}</div>}
          </div>
          <pre className="cp-json">{json}</pre>
          <button className="cp-copy" onClick={copy}>{copied ? '복사됨 ✓' : 'JSON 복사'}</button>
          <p className="cp-help">
            타원: 중심을 누른 채 드래그하면 반지름 지정 · 화살표: 시작점 클릭 후 방향 선택
          </p>
        </div>
      </div>
    </div>
  )
}

function PreviewArrow({ dir, x, y, viewW }) {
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

function buildJson(image, region, arrow) {
  const parts = [`  image: "${image}",`]
  if (region) {
    parts.push(`  region: { shape: "ellipse", cx: ${region.cx}, cy: ${region.cy}, rx: ${region.rx}, ry: ${region.ry} },`)
  }
  if (arrow) {
    parts.push(`  arrow: { dir: "${arrow.dir}", x: ${arrow.x}, y: ${arrow.y} },`)
  }
  return `overlay: {\n${parts.join('\n')}\n}`
}
