import { useCallback, useEffect, useRef } from 'react'

// mp3 재생 훅. 동시에 하나만 재생, 새 큐가 오면 기존 중단(§8).
// public/audio/ 에 파일이 있으면 재생, 없으면 콘솔 로그로 대체.
// play()는 HTMLAudioElement를 반환한다 → 호출부에서 'ended' 이벤트로 재생 종료를 감지할 수 있다.
// 파일이 없거나 자동재생이 차단되면 흐름이 멈추지 않도록 'ended'를 합성해 발생시킨다.
export default function useAudio() {
  const ref = useRef(null)

  const stop = useCallback(() => {
    if (ref.current) {
      ref.current.pause()
      ref.current.currentTime = 0
      ref.current = null
    }
  }, [])

  const play = useCallback(
    (file) => {
      if (!file) return null
      stop()
      const src = `${import.meta.env.BASE_URL}audio/${encodeURIComponent(file)}`
      const audio = new Audio(src)
      ref.current = audio
      audio.play().catch(() => {
        console.log(`[audio] 재생 대체(파일 없음/자동재생 차단): ${file}`)
        // 리스너가 다음 단계로 진행할 수 있도록 종료 이벤트 합성
        setTimeout(() => audio.dispatchEvent(new Event('ended')), 400)
      })
      return audio
    },
    [stop],
  )

  useEffect(() => stop, [stop])

  return { play, stop }
}
