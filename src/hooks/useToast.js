import { useCallback, useRef, useState } from 'react'

// 간단한 단일 토스트: 새 메시지가 오면 이전 타이머를 대체한다.
export default function useToast(durationMs = 1800) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const showToast = useCallback(
    (msg) => {
      setToast(msg)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setToast(null), durationMs)
    },
    [durationMs],
  )

  return { toast, showToast }
}
