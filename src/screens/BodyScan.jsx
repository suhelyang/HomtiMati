import { useEffect, useRef, useState } from 'react'
import { poseSrc } from '../data/exercises.js'
import useAudio from '../hooks/useAudio.js'

// 프로필 생성 시 신체 측정. 두 가지 측정 자세를 순서대로 안내.
// 화면: 간결한 지시 + 주의사항 + 실시간 압력 스캔 연출(측정되고 있다는 느낌). 상세 설명은 음성.
// 각 단계는 안내 음성이 끝나면 자동으로 넘어간다(음성이 잘리지 않도록). 데모용 건너뛰기 제공.
const STEPS = [
  { key: 'pose1', image: '측정1', audio: 'measure_pose1.mp3' },
  { key: 'pose2', image: '측정2', audio: 'measure_pose2.mp3' },
]
const CAUTIONS = ['몸을 최대한 바닥과 붙이세요', '얼굴은 코와 이마가 바닥에 닿게 하세요']
const FALLBACK_MS = 30000 // 안전장치: 음성이 매우 길거나 종료 감지 실패 시

// 누운 몸을 따라 분포한 압력 감지점(연출용)
const SCAN_POINTS = [
  { x: 20, y: 60 }, { x: 31, y: 65 }, { x: 42, y: 61 }, { x: 52, y: 66 },
  { x: 62, y: 62 }, { x: 71, y: 67 }, { x: 80, y: 63 }, { x: 26, y: 70 }, { x: 57, y: 58 },
]

export default function BodyScan({ onDone, onCancel }) {
  const [step, setStep] = useState(0)
  const { play, stop } = useAudio()
  const advancedRef = useRef(false)

  useEffect(() => {
    advancedRef.current = false
    const advance = () => {
      if (advancedRef.current) return
      advancedRef.current = true
      setStep((s) => s + 1)
    }

    if (step >= STEPS.length) {
      const el = play('bodyscan_done.mp3')
      el?.addEventListener('ended', onDone, { once: true })
      const fb = setTimeout(onDone, 4000)
      return () => {
        el?.removeEventListener('ended', onDone)
        clearTimeout(fb)
      }
    }

    const el = play(STEPS[step].audio)
    el?.addEventListener('ended', advance, { once: true })
    const fb = setTimeout(advance, FALLBACK_MS)
    return () => {
      el?.removeEventListener('ended', advance)
      clearTimeout(fb)
    }
  }, [step, onDone, play])

  useEffect(() => stop, [stop])

  const skip = () => {
    if (advancedRef.current) return
    advancedRef.current = true
    stop()
    setStep((s) => s + 1)
  }

  const done = step >= STEPS.length

  if (done) {
    return (
      <div className="screen bodyscan-screen">
        <div className="scan-done">
          <div className="scan-check">✓</div>
          <h1 className="screen-title">프로필이 생성되었습니다</h1>
          <p className="scan-sub">신체 측정이 완료되었습니다</p>
        </div>
      </div>
    )
  }

  return (
    <div className="screen bodyscan-screen">
      <button className="back-btn corner" onClick={onCancel}>← 취소</button>

      <div className="bodyscan-body">
        <div className="scan-pose-tile">
          <img className="scan-pose-img" src={poseSrc(STEPS[step].image)} alt="측정 자세" />
          {/* 실시간 압력 스캔 연출 */}
          <div className="scan-points">
            {SCAN_POINTS.map((p, i) => (
              <span
                key={i}
                className="scan-point"
                style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${(i % 5) * 0.3}s` }}
              />
            ))}
          </div>
          <div className="scan-line" />
        </div>

        <div className="scan-guide">
          <span className="scan-step-badge">신체 측정 {step + 1} / {STEPS.length}</span>
          <h1 className="scan-guide-title">그림과 같이<br />자세를 취하세요</h1>

          <ul className="scan-cautions">
            {CAUTIONS.map((c) => (
              <li key={c}>⚠ {c}</li>
            ))}
          </ul>

          <MeasureLive />

          <button className="scan-next" onClick={skip}>다음 ▶</button>
        </div>
      </div>
    </div>
  )
}

// 실시간 압력 측정 표시 (측정되고 있다는 느낌 강화)
function MeasureLive() {
  const [val, setVal] = useState({ pressure: 42, area: 68 })

  useEffect(() => {
    const t = setInterval(() => {
      setVal({
        pressure: 38 + Math.round(Math.random() * 12),
        area: 60 + Math.round(Math.random() * 15),
      })
    }, 350)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="scan-live">
      <div className="scan-live-head">
        <span className="scan-live-dot" />
        실시간 압력 측정 중
      </div>
      <div className="scan-bars">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <span key={i} className="scan-bar" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </div>
      <div className="scan-live-metrics">
        <span>접촉 압력 <b>{val.pressure}</b> kPa</span>
        <span>접촉 면적 <b>{val.area}</b> %</span>
      </div>
    </div>
  )
}
