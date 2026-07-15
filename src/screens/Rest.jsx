import { useEffect, useState } from 'react'
import { poseSrc } from '../data/exercises.js'

// 세트 간 휴식: 15초 카운트다운 + 스킵. 다음 세트 안내.
export default function Rest({ session, onNext }) {
  const { exercise, currentSet } = session
  const [count, setCount] = useState(15)

  useEffect(() => {
    if (count <= 0) {
      onNext()
      return
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [count, onNext])

  const nextSet = Math.min(currentSet + 1, exercise.sets)

  return (
    <div className="screen rest-screen">
      <h1 className="screen-title">잠시 휴식하세요</h1>
      <div className="rest-count">{count}</div>
      <p className="rest-next">다음: 세트 {nextSet}/{exercise.sets}</p>
      <img className="rest-muscle" src={poseSrc(exercise.muscleImage)} alt="" />
      <button className="primary-btn" onClick={onNext}>건너뛰기</button>
    </div>
  )
}
