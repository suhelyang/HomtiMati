import { useEffect, useState } from 'react'
import { EXERCISES, poseSrc } from '../data/exercises.js'
import useAudio from '../hooks/useAudio.js'

// 카테고리별 운동 카드 목록. 활성 카드 선택 시 요약 확인 후 시작.
// 도전 모드(요가 나무 자세)는 세트/횟수 대신 '도전 모드'로 표시한다(§12).
export default function ExerciseSelect({ category, onSelect, onBack, showToast }) {
  const [picked, setPicked] = useState(null)
  const catId = category?.id ?? 'fitness'
  const catLabel = category?.label ?? '헬스'
  const list = EXERCISES.filter((e) => e.category === catId)
  const { play } = useAudio()
  useEffect(() => {
    play('choose exercise.mp3')
  }, [play])

  const handleCard = (ex) => {
    if (!ex.enabled) {
      showToast('시연 준비 중입니다')
      return
    }
    setPicked(ex)
  }

  const summary = (ex) => {
    if (ex.type === 'challenge') return '도전 모드 · 최고 기록에 도전'
    return ex.type === 'hold'
      ? `${ex.sets}세트 × ${ex.holdSec}초`
      : `${ex.sets}세트 × ${ex.repsPerSet}회`
  }

  return (
    <div className="screen exercise-screen">
      <div className="screen-topbar">
        <button className="back-btn" onClick={onBack}>← 뒤로</button>
        <h1 className="screen-title small">{catLabel} · 운동 선택</h1>
        <span style={{ width: 72 }} />
      </div>

      <div className="exercise-grid">
        {list.map((ex) => (
          <button
            key={ex.id}
            className={`exercise-card ${ex.enabled ? '' : 'is-locked'} ${picked?.id === ex.id ? 'is-picked' : ''}`}
            onClick={() => handleCard(ex)}
          >
            {/* 타일 배경색을 이미지 배경색(--img-bg)과 동일하게 맞춰 경계가 보이지 않게 한다 */}
            <span className="card-thumb-tile">
              <img className="card-thumb" src={poseSrc(ex.cardImage)} alt={ex.name} />
            </span>
            <span className="card-name">{ex.name}</span>
            <span className="card-tags">{ex.tags.join(' · ')}</span>
            {!ex.enabled && <span className="lock-overlay">🔒</span>}
          </button>
        ))}
      </div>

      <div className="exercise-footer">
        {picked ? (
          <>
            <span className="pick-summary">
              {picked.name} — {summary(picked)}
            </span>
            <button className="primary-btn" onClick={() => onSelect(picked)}>
              시작하기
            </button>
          </>
        ) : (
          <span className="pick-hint">운동을 선택하세요</span>
        )}
      </div>
    </div>
  )
}
