import { useEffect, useState } from 'react'

const STAGE_W = 1280
const STAGE_H = 960 // 4:3 가로형 디스플레이

// 1280x720 스테이지를 뷰포트에 맞춰 균일 스케일. 발표는 데스크톱/빔프로젝터 기준.
export default function useStageScale() {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const update = () => {
      const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)
      setScale(s)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return scale
}
