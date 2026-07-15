import { useCallback, useEffect, useRef, useState } from 'react'

// 뱃지 획득 토스트 순차 큐(§12.6). 한 번에 하나만, VISIBLE_MS 후 다음으로.
const VISIBLE_MS = 3000

export default function useBadgeQueue() {
  const [current, setCurrent] = useState(null)
  const queueRef = useRef([])
  const currentRef = useRef(null)
  const timerRef = useRef(null)

  const showNext = useCallback(() => {
    timerRef.current = null // 방금 실행된 타이머 정리(큐가 비어도 참조가 남지 않게)
    const next = queueRef.current.shift() || null
    currentRef.current = next
    setCurrent(next)
    if (next) {
      timerRef.current = setTimeout(() => {
        currentRef.current = null
        setCurrent(null)
        // 잠깐의 간격 후 다음 토스트
        timerRef.current = setTimeout(showNext, 250)
      }, VISIBLE_MS)
    }
  }, [])

  const push = useCallback(
    (badge) => {
      queueRef.current.push(badge)
      if (!currentRef.current && !timerRef.current) showNext()
    },
    [showNext],
  )

  useEffect(() => () => clearTimeout(timerRef.current), [])

  return { current, push }
}
