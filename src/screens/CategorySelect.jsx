import { useEffect } from 'react'
import { CATEGORIES, categoryEnabled } from '../data/exercises.js'
import useAudio from '../hooks/useAudio.js'

// 카테고리 선택. 개방 여부는 선택된 모드(mode)에 종속된다(§모드 → 카테고리).
export default function CategorySelect({ mode, onSelect, onBack, showToast }) {
  const { play } = useAudio()
  useEffect(() => {
    play('choose category.mp3')
  }, [play])

  const handle = (cat) => {
    if (!categoryEnabled(mode, cat.id)) {
      showToast(`${mode?.label ?? '이 모드'}에서는 준비 중입니다`)
      return
    }
    onSelect(cat)
  }

  return (
    <div className="screen category-screen">
      <div className="screen-topbar">
        <button className="back-btn" onClick={onBack}>← 모드</button>
        <h1 className="screen-title small">{mode?.label} · 운동 종류를 선택하세요</h1>
        <span style={{ width: 96 }} />
      </div>

      <div className="category-buttons">
        {CATEGORIES.map((cat) => {
          const enabled = categoryEnabled(mode, cat.id)
          return (
            <button
              key={cat.id}
              className={`category-btn ${enabled ? '' : 'is-locked'}`}
              onClick={() => handle(cat)}
            >
              <span className="category-label">{cat.label}</span>
              {!enabled && <span className="lock-badge">🔒 준비 중</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
