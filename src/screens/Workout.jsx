import { useEffect, useRef, useState } from 'react'
import { poseSrc } from '../data/exercises.js'
import PoseOverlay from '../components/PoseOverlay.jsx'
import PressureHeatmap from '../components/PressureHeatmap.jsx'
import BalanceGauge from '../components/BalanceGauge.jsx'

// 정상 진행 속도(실제 리듬). 시연 시간 단축은 화면 밖 '운동 마침 가정' 버튼으로 처리.
const REP_MS = 2000 // 반복 1회당 시간
const HOLD_MS = 1000 // 유지 운동 1초 카운트다운 간격

// 핵심 화면. activeDefect가 있으면 오버레이·히트맵·게이지·배너가 동시에 반응하고
// 교정 전까지 횟수 카운트가 정지된다(서사 강화). goodFlash 시 교정 완료 배너.
export default function Workout({ session, onFinishSet, onStop, activeDefect, goodFlash }) {
  const { exercise, currentSet } = session
  const isHold = exercise.type === 'hold'

  const [reps, setReps] = useState(0)
  const [remainSec, setRemainSec] = useState(exercise.holdSec || 0)
  const [poseIdx, setPoseIdx] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const finishedRef = useRef(false)
  const pausedRef = useRef(false)
  pausedRef.current = paused
  const hasDefect = !!activeDefect
  // 결함 중에는 카운트 정지(교정 전엔 진행 안 됨)
  const frozenRef = useRef(false)
  frozenRef.current = paused || hasDefect

  useEffect(() => {
    finishedRef.current = false
    setReps(0)
    setRemainSec(exercise.holdSec || 0)
    setElapsed(0)
    setPaused(false)
  }, [currentSet, exercise])

  // 경과 시간(1초) — 일시정지 중 멈춤
  useEffect(() => {
    const t = setInterval(() => {
      if (!pausedRef.current) setElapsed((e) => e + 1)
    }, 1000)
    return () => clearInterval(t)
  }, [currentSet])

  // 목표 자세 이미지 1↔2 주기 전환 (2초) — 반복 운동만
  useEffect(() => {
    if (isHold || exercise.poseImages.length < 2) return
    const t = setInterval(() => {
      if (!frozenRef.current) setPoseIdx((i) => (i + 1) % exercise.poseImages.length)
    }, 2000)
    return () => clearInterval(t)
  }, [isHold, exercise])

  // 진행 로직 — 일시정지/결함 중 멈춤
  useEffect(() => {
    const t = setInterval(() => {
      if (frozenRef.current) return
      if (isHold) {
        setRemainSec((s) => Math.max(0, s - 1))
      } else {
        setReps((r) => Math.min(exercise.repsPerSet, r + 1))
      }
    }, isHold ? HOLD_MS : REP_MS)
    return () => clearInterval(t)
  }, [currentSet, exercise, isHold])

  // 세트 완료 감지
  useEffect(() => {
    if (finishedRef.current) return
    const done = isHold ? remainSec <= 0 : reps >= exercise.repsPerSet
    const started = isHold ? true : reps > 0
    if (done && started) {
      finishedRef.current = true
      onFinishSet()
    }
  }, [reps, remainSec, isHold, exercise, onFinishSet])

  const handleStop = () => {
    if (finishedRef.current) return
    finishedRef.current = true
    onStop()
  }

  const cyclingPose = exercise.poseImages[poseIdx] || exercise.poseImages[0]
  const downPose = exercise.poseImages[exercise.poseImages.length - 1]
  const overlay = activeDefect?.overlay
  const displayImage = hasDefect ? overlay.image || downPose : cyclingPose

  const mmss = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`

  return (
    <div className="screen workout-screen">
      {/* 상단 바 */}
      <div className="workout-topbar">
        <span className="wt-name">{exercise.name}</span>
        <span className="wt-set">세트 {currentSet}/{exercise.sets}</span>
        <span className="wt-count">
          {isHold ? `${remainSec}초` : `${reps}/${exercise.repsPerSet}회`}
        </span>
        <span className="wt-time">⏱ {mmss}</span>
        <div className="wt-controls">
          <button className="wt-ctrl" onClick={() => setPaused((p) => !p)}>
            {paused ? '▶ 재개' : '❚❚ 일시정지'}
          </button>
          <button className="wt-ctrl stop" onClick={handleStop}>■ 중단</button>
        </div>
      </div>

      {/* 본문 3분할 */}
      <div className="workout-body">
        <div className="wb-pose">
          <PoseOverlay
            image={displayImage}
            region={hasDefect ? overlay.region : null}
            arrow={hasDefect ? overlay.arrow : null}
            active={hasDefect}
          />
        </div>
        <div className="wb-heatmap">
          <PressureHeatmap exercise={exercise} effect={hasDefect ? activeDefect.heatmap : null} />
        </div>
        <div className="wb-balance">
          <BalanceGauge value={hasDefect ? activeDefect.balance : null} />
        </div>
      </div>

      {/* 하단 큐 배너 */}
      {paused ? (
        <div className="cue-banner paused">일시정지됨</div>
      ) : hasDefect ? (
        <div className="cue-banner warn">▶ {activeDefect.text}</div>
      ) : goodFlash ? (
        <div className="cue-banner ok">좋습니다, 자세가 교정되었습니다</div>
      ) : (
        <div className="cue-banner ok">자세가 안정적입니다</div>
      )}
    </div>
  )
}
