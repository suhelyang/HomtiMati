import { useEffect, useRef, useState } from 'react'
import './styles/screens.css'
import DisplayFrame from './components/DisplayFrame.jsx'
import InjectPanel from './components/InjectPanel.jsx'
import ProfileSelect from './screens/ProfileSelect.jsx'
import BodyScan from './screens/BodyScan.jsx'
import ModeSelect from './screens/ModeSelect.jsx'
import CategorySelect from './screens/CategorySelect.jsx'
import ExerciseSelect from './screens/ExerciseSelect.jsx'
import Ready from './screens/Ready.jsx'
import Workout from './screens/Workout.jsx'
import ChallengeWorkout from './screens/ChallengeWorkout.jsx'
import ChallengeResult from './screens/ChallengeResult.jsx'
import Rest from './screens/Rest.jsx'
import Result from './screens/Result.jsx'
import CoordPicker from './dev/CoordPicker.jsx'
import { PROFILES } from './data/profiles.js'
import { defectsForExercise } from './data/defects.js'
import useStageScale from './hooks/useStageScale.js'
import useToast from './hooks/useToast.js'
import useAudio from './hooks/useAudio.js'

const INITIAL_SESSION = {
  profile: null,
  mode: null,
  category: null,
  exercise: null,
  currentSet: 1,
  defectCount: 0,
  startTime: null,
}

const GOOD_FLASH_MS = 2500

export default function App() {
  const scale = useStageScale()
  const { toast, showToast } = useToast()
  const audio = useAudio()
  const [screen, setScreen] = useState('profile')
  const [profiles, setProfiles] = useState(PROFILES)
  const [session, setSession] = useState(INITIAL_SESSION)

  // 요가 도전 모드 제어(§12.5): 배속·엔진 상태는 App이 소유하고, 흔들림/종료는 apiRef 브리지로 호출.
  const [challengeSpeed, setChallengeSpeed] = useState(1)
  const [challengeState, setChallengeState] = useState('idle')
  const [challengeResult, setChallengeResult] = useState(null)
  const challengeApiRef = useRef(null)

  // 결함 이벤트 상태
  const [activeDefect, setActiveDefect] = useState(null)
  const [goodFlash, setGoodFlash] = useState(false)
  const recoverTimer = useRef(null)
  const goodTimer = useRef(null)

  const clearDefectTimers = () => {
    if (recoverTimer.current) clearTimeout(recoverTimer.current)
    if (goodTimer.current) clearTimeout(goodTimer.current)
    recoverTimer.current = null
    goodTimer.current = null
  }
  const resetDefectState = () => {
    clearDefectTimers()
    setActiveDefect(null)
    setGoodFlash(false)
  }
  useEffect(() => clearDefectTimers, [])

  // 개발용 CoordPicker 라우팅 (발표 UI엔 노출 안 함)
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (next) => setScreen(next)

  const selectProfile = (profile) => {
    setSession({ ...INITIAL_SESSION, profile })
    go('mode')
  }

  const selectMode = (mode) => {
    setSession((s) => ({ ...s, mode, category: null, exercise: null }))
    go('category')
  }

  const selectCategory = (category) => {
    setSession((s) => ({ ...s, category, exercise: null }))
    go('exercise')
  }

  const createProfile = () => {
    const n = profiles.filter((p) => p.id.startsWith('new')).length + 1
    setProfiles((ps) => [
      ...ps,
      { id: `new${n}`, name: '새 프로필', emoji: '🙂', age: 22, height: 170, weight: 65 },
    ])
    go('profile')
  }

  const selectExercise = (exercise) => {
    setSession((s) => ({ ...s, exercise, currentSet: 1, defectCount: 0, startTime: null }))
    go('ready')
  }

  const startWorkout = () => {
    resetDefectState()
    audio.play('start.mp3')
    setSession((s) => ({ ...s, startTime: Date.now(), currentSet: 1 }))
    go(session.exercise?.type === 'challenge' ? 'challenge' : 'workout')
  }

  // 요가 도전 종료(§12.5 tree_foot_down / 수동 / 시간 종료) → 도전 결과(§12.7)로 전환.
  const finishChallenge = (result) => {
    resetDefectState()
    if (result?.reason) showToast(result.reason)
    audio.play('challenge_end.mp3')
    setChallengeSpeed(1)
    setChallengeState('idle')
    setChallengeResult(result)
    go('challengeResult')
  }

  // 세트 완료: 마지막 세트면 결과로(세션 완료 음성), 아니면 휴식으로(세트 완료 음성).
  const finishSet = () => {
    resetDefectState()
    const isLast = session.currentSet >= session.exercise.sets
    audio.play(isLast ? 'session_done.mp3' : 'set_done.mp3')
    go(isLast ? 'result' : 'rest')
  }

  const nextSet = () => {
    resetDefectState()
    setSession((s) => ({ ...s, currentSet: Math.min(s.currentSet + 1, s.exercise.sets) }))
    go('workout')
  }

  const stopWorkout = () => {
    resetDefectState()
    audio.play('session_done.mp3')
    go('result')
  }

  const restart = () => {
    resetDefectState()
    setSession(INITIAL_SESSION)
    setChallengeResult(null)
    setChallengeState('idle')
    setChallengeSpeed(1)
    go('profile')
  }

  // 결함 주입: 발동 → 오버레이·히트맵·게이지·배너·음성 동시 반응, recoverSec 후 자동 복귀
  const injectDefect = (defect) => {
    if (activeDefect) return
    clearDefectTimers()
    setGoodFlash(false)
    setActiveDefect(defect)
    setSession((s) => ({ ...s, defectCount: s.defectCount + 1 }))
    audio.play(defect.audio)
    recoverTimer.current = setTimeout(() => recover(true), defect.recoverSec * 1000)
  }

  // 자동/수동 복귀. good=true면 '좋습니다' 음성+배너.
  const recover = (good) => {
    clearDefectTimers()
    setActiveDefect(null)
    if (good) {
      audio.play('good.mp3')
      setGoodFlash(true)
      goodTimer.current = setTimeout(() => setGoodFlash(false), GOOD_FLASH_MS)
    }
  }

  let content
  if (hash === '#/dev/coords') {
    content = <CoordPicker />
  } else {
    switch (screen) {
      case 'profile':
        content = (
          <ProfileSelect profiles={profiles} onSelect={selectProfile} onCreate={() => go('bodyscan')} />
        )
        break
      case 'bodyscan':
        content = <BodyScan onDone={createProfile} onCancel={() => go('profile')} />
        break
      case 'mode':
        content = <ModeSelect onSelect={selectMode} onBack={() => go('profile')} />
        break
      case 'category':
        content = (
          <CategorySelect
            mode={session.mode}
            onSelect={selectCategory}
            onBack={() => go('mode')}
            showToast={showToast}
          />
        )
        break
      case 'exercise':
        content = (
          <ExerciseSelect
            category={session.category}
            onSelect={selectExercise}
            onBack={() => go('category')}
            showToast={showToast}
          />
        )
        break
      case 'ready':
        content = <Ready profile={session.profile} onDone={startWorkout} />
        break
      case 'workout':
        content = (
          <Workout
            session={session}
            onFinishSet={finishSet}
            onStop={stopWorkout}
            activeDefect={activeDefect}
            goodFlash={goodFlash}
          />
        )
        break
      case 'challenge':
        content = (
          <ChallengeWorkout
            session={session}
            speed={challengeSpeed}
            apiRef={challengeApiRef}
            onFinish={finishChallenge}
            onStateChange={setChallengeState}
          />
        )
        break
      case 'challengeResult':
        content = <ChallengeResult session={session} result={challengeResult} onRestart={restart} />
        break
      case 'rest':
        content = <Rest session={session} onNext={nextSet} />
        break
      case 'result':
        content = <Result session={session} onRestart={restart} />
        break
      default:
        content = null
    }
  }

  const inWorkout = screen === 'workout'
  const inChallenge = screen === 'challenge'

  return (
    <div className="stage-outer">
      <div className="stage" style={{ transform: `scale(${scale})` }}>
        <DisplayFrame>{content}</DisplayFrame>
        <InjectPanel
          exercise={inWorkout || inChallenge ? session.exercise : null}
          defects={inWorkout ? defectsForExercise(session.exercise.id) : []}
          activeDefectId={activeDefect?.id ?? null}
          onInject={injectDefect}
          onRecover={() => recover(false)}
          onSkip={finishSet}
          challenge={
            inChallenge
              ? {
                  wobbling: challengeState === 'wobbling',
                  ended: challengeState === 'ended',
                  speed: challengeSpeed,
                  onWobble: () => challengeApiRef.current?.wobble(),
                  onFootDown: () => challengeApiRef.current?.footDown(),
                  onToggleSpeed: () => setChallengeSpeed((s) => (s === 1 ? 8 : 1)),
                }
              : null
          }
        />
        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  )
}
