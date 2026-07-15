import { useEffect } from 'react'
import { CATEGORIES } from '../data/exercises.js'
import useAudio from '../hooks/useAudio.js'

export default function CategorySelect({ onSelect, onBack, showToast }) {
  const { play } = useAudio()
  useEffect(() => {
    play('choose category.mp3')
  }, [play])

  const handle = (cat) => {
    if (!cat.enabled) {
      showToast('시연 준비 중입니다')
      return
    }
    onSelect(cat)
  }

  return (
    <div className="screen category-screen">
      <div className="screen-topbar">
        <button className="back-btn" onClick={onBack}>← 프로필</button>
        <h1 className="screen-title small">운동 종류를 선택하세요</h1>
        <span style={{ width: 96 }} />
      </div>

      <div className="category-buttons">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`category-btn ${cat.enabled ? '' : 'is-locked'}`}
            onClick={() => handle(cat)}
          >
            <span className="category-label">{cat.label}</span>
            {!cat.enabled && <span className="lock-badge">🔒 준비 중</span>}
          </button>
        ))}
      </div>
    </div>
  )
}
