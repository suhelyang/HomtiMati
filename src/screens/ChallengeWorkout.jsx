import { useCallback, useEffect, useRef, useState } from 'react'
import PoseOverlay from '../components/PoseOverlay.jsx'
import Ring from '../components/Ring.jsx'
import ScoreTimeline from '../components/ScoreTimeline.jsx'
import useChallengeEngine from '../hooks/useChallengeEngine.js'
import useAudio from '../hooks/useAudio.js'

// 요가 도전 모드 화면(§12.4). 점수 엔진(§12.3/12.9) + 누적 점수 타임라인 + 경신 판정·연출.
// 결함 주입(tree_wobble/tree_foot_down)·2배속은 InjectPanel(App)에서 apiRef 브리지로 제어(§12.5).
const BANNER_MS = 3500

// 흔들림 시 지지발(왼발) 강조 오버레이. 좌표 = 3D나무1 원본 픽셀(1024×1536).
const SUPPORT_FOOT = { shape: 'ellipse', cx: 490, cy: 1350, rx: 92, ry: 52 }

export default function ChallengeWorkout({ session, speed = 1, apiRef, onEnd, onFootDown, onStateChange }) {
  const { exercise } = session
  const poseImage = exercise.poseImages?.[0] || '3D나무1'
  const { play } = useAudio()

  const [banner, setBanner] = useState(null)
  const bannerTimer = useRef(null)
  useEffect(() => () => clearTimeout(bannerTimer.current), [])

  // 경신 판정 콜백(§12.4): 오늘/30일 최고 각각 1회. 배너 문구·음성 구분.
  const onRecordBreak = useCallback(
    (ghostId) => {
      const isMonth = ghostId === 'month'
      play(isMonth ? 'record_broken_month.mp3' : 'record_broken.mp3')
      setBanner(isMonth ? '이번 달 최고 기록 경신!' : '오늘 최고 기록 경신!')
      clearTimeout(bannerTimer.current)
      bannerTimer.current = setTimeout(() => setBanner(null), BANNER_MS)
    },
    [play],
  )

  // 난이도 계수: 합장 = 1.0(§12.3). 배속은 App(InjectPanel)에서 speed 프롭으로 주입.
  const engine = useChallengeEngine({ difficulty: 1.0, speed, onRecordBreak })

  // 결함 종료(tree_foot_down): 도전 종료가 진행 중 모든 이벤트에 우선(§12.5).
  const footDown = () => {
    engine.end()
    onFootDown?.()
  }

  // InjectPanel(App)이 호출할 제어 브리지. 매 렌더 최신 클로저로 갱신.
  useEffect(() => {
    if (apiRef) apiRef.current = { wobble: engine.wobble, footDown }
  })

  // 엔진 상태를 App으로 보고 → InjectPanel 버튼 활성/비활성 반영.
  useEffect(() => {
    onStateChange?.(engine.state)
  }, [engine.state, onStateChange])

  // 흔들림 진입 시 교정 음성(§12.5).
  useEffect(() => {
    if (engine.state === 'wobbling') play('cue_tree_focus.mp3')
  }, [engine.state, play])

  const handleEnd = () => {
    engine.end()
    onEnd()
  }

  return (
    <div className="screen workout-screen challenge-screen">
      {/* 상단 바: 운동명 · 경과 시간 · 누적 점수 */}
      <div className="workout-topbar">
        <span className="wt-name">🌳 {exercise.name} 도전</span>
        <span className="wt-time">⏱ {fmt(engine.elapsed)}</span>
        <span className="wt-count">{engine.score.toLocaleString()}점</span>
        {engine.paused && (
          <span className="score-paused">⏸ 점수 일시정지 — 자세를 먼저 안정시키세요</span>
        )}
        <div className="wt-controls">
          <button className="wt-ctrl stop" onClick={handleEnd}>■ 도전 종료</button>
        </div>
      </div>

      {/* 본문 3분할 (30 / 40 / 30) */}
      <div className="workout-body challenge-body">
        <div className="wb-pose">
          <PoseOverlay
            image={poseImage}
            region={engine.paused ? SUPPORT_FOOT : null}
            active={engine.paused}
          />
        </div>
        <div className="wb-graph">
          <ScoreTimeline samples={engine.samples} broken={engine.broken} />
        </div>
        <div className="wb-side">
          <Ring
            pct={engine.stability}
            color={stabColor(engine.stability)}
            value={`${Math.round(engine.stability)}%`}
            label="안정도"
            size={148}
          />
          <div className="mini-heatmap placeholder-box">
            접촉점 미니 히트맵
            <br />
            <small>7단계에서 구현</small>
          </div>
        </div>
      </div>

      {/* 하단 큐 배너 */}
      {banner ? (
        <div className="cue-banner record">🎉 {banner}</div>
      ) : engine.paused ? (
        <div className="cue-banner warn">▶ 시선을 한 점에 고정하세요</div>
      ) : (
        <div className="cue-banner ok">한 발로 균형을 잡고 자세를 유지하세요</div>
      )}
    </div>
  )
}

function fmt(sec) {
  const s = Math.floor(sec)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function stabColor(s) {
  return s >= 80 ? '#38d39f' : s >= 70 ? '#ffb020' : '#e6483c'
}
