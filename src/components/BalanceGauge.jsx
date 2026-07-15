import { useEffect, useState } from 'react'

// 좌우 균형 게이지. 평상시 48~52 사이 랜덤 워크, 결함 시 value로 이동(예: [62,38]).
export default function BalanceGauge({ value }) {
  const [left, setLeft] = useState(50)

  useEffect(() => {
    if (value) {
      setLeft(value[0])
      return
    }
    const t = setInterval(() => {
      setLeft((prev) => {
        const n = prev + (Math.random() * 2 - 1) * 1.6
        return Math.round(Math.max(47, Math.min(53, n)))
      })
    }, 700)
    return () => clearInterval(t)
  }, [value])

  const l = value ? value[0] : left
  const r = 100 - l
  const warn = Math.abs(l - 50) >= 8

  return (
    <div className="balance-gauge">
      <span className="bg-title">좌우 균형</span>
      <div className="bg-values">
        <span className={warn && l > 50 ? 'hot' : ''}>{l}</span>
        <span className="bg-colon">:</span>
        <span className={warn && r > 50 ? 'hot' : ''}>{r}</span>
      </div>
      <div className={`bg-bar ${warn ? 'warn' : ''}`}>
        <div className="bg-fill" style={{ width: `${l}%` }} />
        <div className="bg-center" />
      </div>
      <div className="bg-labels">
        <span>왼쪽</span>
        <span>오른쪽</span>
      </div>
    </div>
  )
}
