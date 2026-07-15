import { useEffect } from 'react'
import { MODES } from '../data/exercises.js'
import useAudio from '../hooks/useAudio.js'

// 운동 방식 선택(프로필 다음 단계). 대결 모드 / 운동 모드.
export default function ModeSelect({ onSelect, onBack }) {
  const { play } = useAudio()
  useEffect(() => {
    play('choose mode.mp3')
  }, [play])

  return (
    <div className="screen category-screen">
      <div className="screen-topbar">
        <button className="back-btn" onClick={onBack}>← 프로필</button>
        <h1 className="screen-title small">운동 방식을 선택하세요</h1>
        <span style={{ width: 96 }} />
      </div>

      <div className="category-buttons">
        {MODES.map((m) => (
          <button key={m.id} className="category-btn mode-btn" onClick={() => onSelect(m)}>
            <span className="mode-icon">{m.icon}</span>
            <span className="category-label">{m.label}</span>
            <span className="mode-desc">{m.tagline}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
