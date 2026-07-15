import { useCallback, useEffect, useRef, useState } from 'react'
import { GHOSTS, WINDOW_SEC } from '../data/ghosts.js'

// 요가 도전 모드 점수 엔진(§12.3, §12.9).
// 규약:
// - 시간·점수는 setInterval 틱 카운트가 아니라 performance.now() 델타로 계산.
// - 화면 갱신은 10Hz로 제한(60fps 상태 갱신 금지). 진행값은 ref에 두고 틱마다만 리렌더.
// - rAF는 useEffect cleanup에서 반드시 해제 → StrictMode 이중 실행으로 점수가 2배로 쌓이는 것 방지.
// - 상태 머신: idle → running ⇄ wobbling → ended. ended는 어느 상태에서든 즉시 진입.

const STEP_MS = 100 // 10Hz 틱/샘플
const STABILITY_MIN = 70 // 이 미만이면 점수 적립 0(§12.3)
const WOBBLE_STABILITY = 60 // 흔들림 시 안정도(§12.5: 85 → 60%대)
const WOBBLE_MS = 4000 // 흔들림 지속(§12.5: 4초 후 자동 안정)

export default function useChallengeEngine({ difficulty = 1.0, speed = 1, active = true, onRecordBreak, onEnded }) {
  const [state, setState] = useState('idle')
  const [, setTick] = useState(0) // 10Hz 리렌더 트리거
  const activeRef = useRef(active) // 인트로 카운트다운 동안 false → 시간·점수 정지
  activeRef.current = active

  const elapsedRef = useRef(0) // 초
  const scoreRef = useRef(0)
  const stabilityRef = useRef(88)
  const samplesRef = useRef([{ t: 0, score: 0 }]) // [{ t, score }] 10Hz
  const stateRef = useRef('idle')
  const wobbleUntilRef = useRef(0) // 흔들림 종료 시각(엔진 경과 초 기준 — 배속·정지에 자연 연동)
  const brokenRef = useRef({}) // ghostId -> true (경신 1회만)
  const stabSumRef = useRef(0) // 평균 안정도 집계(§12.7)
  const stabCountRef = useRef(0)

  const speedRef = useRef(speed)
  speedRef.current = speed
  const cbRef = useRef({ onRecordBreak, onEnded })
  cbRef.current = { onRecordBreak, onEnded }

  const setBoth = useCallback((s) => {
    stateRef.current = s
    setState(s)
  }, [])

  const end = useCallback(() => {
    if (stateRef.current === 'ended') return
    setBoth('ended')
    cbRef.current.onEnded?.({ elapsed: elapsedRef.current, score: Math.round(scoreRef.current) })
  }, [setBoth])

  // 종료(tree_foot_down)는 진행 중인 모든 이벤트에 우선(§12.5) — end()가 상태 무관 즉시 처리.
  const wobble = useCallback(() => {
    if (stateRef.current !== 'running') return
    wobbleUntilRef.current = elapsedRef.current + WOBBLE_MS / 1000
    setBoth('wobbling')
  }, [setBoth])

  useEffect(() => {
    // 마운트마다 초기화(StrictMode 재실행 대비)
    elapsedRef.current = 0
    scoreRef.current = 0
    stabilityRef.current = 88
    samplesRef.current = [{ t: 0, score: 0 }]
    brokenRef.current = {}
    stabSumRef.current = 0
    stabCountRef.current = 0
    wobbleUntilRef.current = 0
    setBoth(activeRef.current ? 'running' : 'idle')

    // 안정도 시뮬레이션(§12.3: 100 − k×COP이동량). Math.random 미사용(결정적).
    const stepStability = () => {
      const now = elapsedRef.current
      if (stateRef.current === 'wobbling') {
        stabilityRef.current = WOBBLE_STABILITY + Math.sin(now * 9) * 3
        if (now >= wobbleUntilRef.current) setBoth('running')
      } else {
        const base = 87 + Math.sin(now * 0.7) * 3 + Math.sin(now * 2.3) * 2
        stabilityRef.current = Math.max(78, Math.min(96, base))
      }
    }

    const doTick = (dtSec) => {
      elapsedRef.current += dtSec
      stepStability()
      const stab = stabilityRef.current
      const rate = stab >= STABILITY_MIN ? difficulty * stab : 0 // 초당 점수(§12.3)
      scoreRef.current += rate * dtSec
      stabSumRef.current += stab
      stabCountRef.current += 1
      samplesRef.current.push({ t: elapsedRef.current, score: scoreRef.current })
      // 경신 판정: 내 누적 > 고스트 최종(§12.4), 각 1회만
      for (const g of GHOSTS) {
        if (!brokenRef.current[g.id] && scoreRef.current > g.finalScore) {
          brokenRef.current[g.id] = true
          cbRef.current.onRecordBreak?.(g.id)
        }
      }
      if (elapsedRef.current >= WINDOW_SEC) end() // 창 끝 도달 → 종료
    }

    let raf = 0
    let last = performance.now()
    let acc = 0
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (stateRef.current === 'ended') return
      if (!activeRef.current) {
        last = now // 대기(인트로) 중엔 경과 시간 누적하지 않음
        return
      }
      acc += (now - last) * speedRef.current // 배속 적용(§12.9)
      last = now
      let updated = false
      // performance.now 델타를 고정 100ms 스텝으로 소진 → 프레임 드랍에도 적분 정확
      while (acc >= STEP_MS) {
        acc -= STEP_MS
        doTick(STEP_MS / 1000)
        updated = true
        if (stateRef.current === 'ended') break
      }
      if (updated) setTick((n) => (n + 1) % 1e9)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [difficulty, setBoth, end])

  // 인트로 카운트다운이 끝나 active=true가 되면 시작.
  useEffect(() => {
    if (active && stateRef.current === 'idle') setBoth('running')
  }, [active, setBoth])

  return {
    state,
    elapsed: elapsedRef.current,
    score: Math.round(scoreRef.current),
    stability: stabilityRef.current,
    avgStability: stabCountRef.current ? stabSumRef.current / stabCountRef.current : stabilityRef.current,
    samples: samplesRef.current,
    broken: brokenRef.current,
    paused: state === 'wobbling', // ⏸ 점수 정지 표시용(§12.3)
    wobble,
    end,
  }
}
