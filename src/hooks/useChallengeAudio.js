import { useCallback, useEffect, useRef } from 'react'

// 요가 도전 모드 음성 우선순위 재생(§12.6): 교정 큐 > 기록 경신 > 뱃지.
// - 교정(correction): 안전 관련 → 항상 최우선. 즉시 재생(하위 중단).
// - 경신(record): 교정 재생 중이면 종료 후 재생, 아니면 즉시.
// - 뱃지(badge): 상위(교정/경신) 재생 중이면 생략.
const LEVEL = { correction: 3, record: 2, badge: 1 }

export default function useChallengeAudio() {
  const curRef = useRef(null) // { audio, level }
  const pendingRecordRef = useRef(null) // 교정 종료 후 재생할 경신 파일

  const stopCur = () => {
    if (curRef.current?.audio) {
      curRef.current.audio.pause()
    }
    curRef.current = null
  }

  const playFile = useCallback((file, level) => {
    const src = `${import.meta.env.BASE_URL}audio/${encodeURIComponent(file)}`
    const audio = new Audio(src)
    curRef.current = { audio, level }
    const onEnd = () => {
      if (curRef.current?.audio === audio) curRef.current = null
      // 교정 종료 후 대기 중이던 경신 재생
      if (pendingRecordRef.current) {
        const p = pendingRecordRef.current
        pendingRecordRef.current = null
        playFile(p, LEVEL.record)
      }
    }
    audio.addEventListener('ended', onEnd, { once: true })
    audio.play().catch(() => {
      console.log(`[audio] 대체(파일 없음/자동재생 차단): ${file}`)
      setTimeout(() => audio.dispatchEvent(new Event('ended')), 400)
    })
  }, [])

  // play(kind, file): kind ∈ 'correction'|'record'|'badge'
  const play = useCallback(
    (kind, file) => {
      if (!file) return
      const cur = curRef.current
      if (kind === 'correction') {
        pendingRecordRef.current = null
        stopCur()
        playFile(file, LEVEL.correction)
      } else if (kind === 'record') {
        if (cur && cur.level === LEVEL.correction) {
          pendingRecordRef.current = file // 교정 종료 후 재생
        } else {
          stopCur()
          playFile(file, LEVEL.record)
        }
      } else {
        // badge: 상위 재생 중이면 생략
        if (cur) return
        playFile(file, LEVEL.badge)
      }
    },
    [playFile],
  )

  useEffect(() => () => stopCur(), [])

  return play
}
