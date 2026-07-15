import { useCallback, useEffect, useRef, useState } from 'react'
import PoseOverlay from '../components/PoseOverlay.jsx'
import Ring from '../components/Ring.jsx'
import ScoreTimeline from '../components/ScoreTimeline.jsx'
import BadgeToast from '../components/BadgeToast.jsx'
import useChallengeEngine from '../hooks/useChallengeEngine.js'
import useChallengeAudio from '../hooks/useChallengeAudio.js'
import useAudio from '../hooks/useAudio.js'
import useBadgeQueue from '../hooks/useBadgeQueue.js'
import { BADGE_BY_ID, tree60Grade } from '../data/badges.js'
import { GHOSTS, GHOST_BY_ID } from '../data/ghosts.js'

// 요가 대결 모드 화면(§12.4~12.6). 온라인 랭커(고스트)와의 대결 인트로 → 점수 엔진 + 타임라인 +
// 경신 연출 + 뱃지 + 알림/음성 우선순위.
const BANNER_MS = 3500

// 흔들림 시 지지발(왼발) 강조 오버레이. 좌표 = 3D나무1 원본 픽셀(1024×1536).
const SUPPORT_FOOT = { shape: 'ellipse', cx: 490, cy: 1350, rx: 92, ry: 52 }

export default function ChallengeWorkout({ session, speed = 1, apiRef, onFinish, onStateChange }) {
  const { exercise } = session
  const poseImage = exercise.poseImages?.[0] || '3D나무1'
  const audioPlay = useChallengeAudio() // 우선순위: 교정 > 경신 > 뱃지(§12.6)
  const { play: playOne } = useAudio() // 인트로 시작음 등 단발성
  const badgeQueue = useBadgeQueue()

  // ── 대결 인트로 카운트다운(3 → 2 → 1 → 시작!) ──
  const [count, setCount] = useState(3)
  const [started, setStarted] = useState(false)
  useEffect(() => {
    if (started) return undefined
    if (count > 0) {
      const t = setTimeout(() => setCount((c) => c - 1), 850)
      return () => clearTimeout(t)
    }
    playOne('start.mp3') // "운동을 시작합니다"
    const t = setTimeout(() => setStarted(true), 650)
    return () => clearTimeout(t)
  }, [count, started, playOne])

  // ── 배너(경신/교정) 상태 ──
  const [banner, setBanner] = useState(null)
  const bannerTimer = useRef(null)
  const pendingBannerRef = useRef(null)
  const pausedRef = useRef(false)
  useEffect(() => () => clearTimeout(bannerTimer.current), [])

  const showBanner = useCallback((text) => {
    setBanner(text)
    clearTimeout(bannerTimer.current)
    bannerTimer.current = setTimeout(() => setBanner(null), BANNER_MS)
  }, [])

  // 경신 판정(§12.4): 온라인 랭커 각각 1회. 교정 배너 중이면 해제 후로 지연(§12.6).
  const onRecordBreak = useCallback(
    (ghostId) => {
      const g = GHOST_BY_ID[ghostId]
      audioPlay('record', ghostId === 'month' ? 'record_broken_month.mp3' : 'record_broken.mp3')
      const text = `${g.label} ${g.user} 님을 추월했어요!`
      if (pausedRef.current) pendingBannerRef.current = text
      else showBanner(text)
    },
    [audioPlay, showBanner],
  )

  // 난이도 계수: 합장 = 1.0(§12.3). active는 인트로 종료 후 true.
  const engine = useChallengeEngine({ difficulty: 1.0, speed, active: started, onRecordBreak })
  pausedRef.current = engine.paused

  // ── 뱃지 판정(§12.6) ──
  const awardedRef = useRef({ tree_first: false, tree60: null, symmetry_95: false })
  const earnedRef = useRef([])
  const keyRef = useRef(0)

  const award = useCallback(
    (id, grade) => {
      const def = BADGE_BY_ID[id]
      if (!def) return
      const existing = earnedRef.current.find((e) => e.id === id)
      if (existing) existing.grade = grade
      else earnedRef.current.push({ id, grade })
      keyRef.current += 1
      badgeQueue.push({ icon: def.icon, name: def.name, desc: def.desc, grade, key: keyRef.current })
      audioPlay('badge', 'badge.mp3')
    },
    [badgeQueue, audioPlay],
  )

  useEffect(() => {
    if (engine.state === 'ended' || engine.state === 'idle') return
    const t = engine.elapsed
    if (t >= 10 && !awardedRef.current.tree_first) {
      awardedRef.current.tree_first = true
      award('tree_first')
    }
    const g = tree60Grade(t)
    if (g && awardedRef.current.tree60 !== g.grade) {
      awardedRef.current.tree60 = g.grade
      award('tree_60', g.grade)
    }
    if (t >= 30 && engine.avgStability >= 95 && !awardedRef.current.symmetry_95) {
      awardedRef.current.symmetry_95 = true
      award('symmetry_95')
    }
  }, [engine.elapsed, engine.state, engine.avgStability, award])

  // 흔들림 진입 시 교정 음성(§12.5, 최우선).
  useEffect(() => {
    if (engine.state === 'wobbling') audioPlay('correction', 'cue_tree_focus.mp3')
  }, [engine.state, audioPlay])

  // 교정 해제 시 지연된 경신 배너 표시(§12.6).
  useEffect(() => {
    if (!engine.paused && pendingBannerRef.current) {
      const text = pendingBannerRef.current
      pendingBannerRef.current = null
      showBanner(text)
    }
  }, [engine.paused, showBanner])

  // ── 종료 → 결과 집계(§12.7) ──
  const finishedRef = useRef(false)
  const finish = (reason) => {
    if (finishedRef.current) return
    finishedRef.current = true
    engine.end()
    onFinish?.({
      reason,
      elapsed: engine.elapsed,
      score: engine.score,
      avgStability: engine.avgStability,
      samples: engine.samples,
      broken: engine.broken,
      badges: earnedRef.current,
    })
  }

  useEffect(() => {
    if (apiRef) apiRef.current = { wobble: engine.wobble, footDown: () => finish('두 발 접촉이 감지되었습니다') }
  })

  useEffect(() => {
    if (engine.state === 'ended') finish('시간 종료')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.state])

  useEffect(() => {
    onStateChange?.(engine.state)
  }, [engine.state, onStateChange])

  return (
    <div className="screen workout-screen challenge-screen">
      {/* 상단 바 */}
      <div className="workout-topbar">
        <span className="wt-name">🌳 {exercise.name} 대결</span>
        <span className="wt-time">⏱ {fmt(engine.elapsed)}</span>
        <span className="wt-count">{engine.score.toLocaleString()}점</span>
        {engine.paused && <span className="score-paused">⏸ 점수 일시정지 — 자세를 먼저 안정시키세요</span>}
        <div className="wt-controls">
          <button className="wt-ctrl stop" onClick={() => finish(null)}>■ 도전 종료</button>
        </div>
      </div>

      {/* 본문 3분할 (30 / 40 / 30) */}
      <div className="workout-body challenge-body">
        <div className="wb-pose">
          <PoseOverlay image={poseImage} region={engine.paused ? SUPPORT_FOOT : null} active={engine.paused} />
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

      {/* 하단 큐 배너 — 교정(안전) 최우선 > 경신 > 기본(§12.6) */}
      {engine.paused ? (
        <div className="cue-banner warn">▶ 시선을 한 점에 고정하세요</div>
      ) : banner ? (
        <div className="cue-banner record">🏆 {banner}</div>
      ) : (
        <div className="cue-banner ok">한 발로 균형을 잡고 자세를 유지하세요</div>
      )}

      {/* 뱃지 획득 토스트 (우하단) */}
      <BadgeToast badge={badgeQueue.current} />

      {/* 대결 인트로: 온라인 랭커와의 대결 + 카운트다운 */}
      {!started && (
        <div className="challenge-intro">
          <div className="ci-title">🌐 온라인 랭킹 대결</div>
          <div className="ci-vs">
            <div className="ci-me">
              <span className="ci-opp-rank">나</span>
              <span className="ci-opp-name">{session.profile?.name || '나'}</span>
              <span className="ci-opp-score">도전!</span>
            </div>
            <span className="ci-vs-mark">VS</span>
            <div className="ci-opps">
              {GHOSTS.map((g) => (
                <div key={g.id} className="ci-opp">
                  <span className="ci-opp-rank">{g.label}</span>
                  <span className="ci-opp-name">{g.user}</span>
                  <span className="ci-opp-score">{g.finalScore.toLocaleString()}점</span>
                </div>
              ))}
            </div>
          </div>
          <div key={count} className={`ci-count ${count <= 0 ? 'go' : ''}`}>{count > 0 ? count : '시작!'}</div>
        </div>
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
