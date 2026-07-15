// 결함 주입 시뮬레이터 (DisplayFrame 바깥에 배치 — 제품 UI 아님).
// 현재 운동의 결함 버튼(2개) + 정상 복귀 + 시연 편의 '운동 마침 가정'.
export default function InjectPanel({ exercise, defects, activeDefectId, onInject, onRecover, onSkip }) {
  if (!exercise) {
    return (
      <div className="inject-panel">
        <div className="inject-label">
          ⚙ 센서 입력 시뮬레이터 <span>(시연용 — 실제 제품에는 없음)</span>
        </div>
        <div className="inject-buttons">
          <span className="inject-placeholder">운동 중일 때 결함 주입 버튼이 표시됩니다</span>
        </div>
      </div>
    )
  }

  const eventActive = !!activeDefectId

  return (
    <div className="inject-panel">
      <div className="inject-label">
        ⚙ 센서 입력 시뮬레이터 <span>(시연용 — 실제 제품에는 없음)</span> · {exercise.name}
      </div>
      <div className="inject-buttons">
        {defects.map((d) => (
          <button
            key={d.id}
            className={`sim-btn defect ${activeDefectId === d.id ? 'on' : ''}`}
            title={d.detect}
            onClick={() => onInject(d)}
            disabled={eventActive}
          >
            {d.label}
          </button>
        ))}
        <button className="sim-btn recover" onClick={onRecover} disabled={!eventActive}>
          ↩ 정상 복귀
        </button>
        <span className="inject-divider" />
        <button className="sim-btn skip" onClick={onSkip}>
          ⏭ 운동 마침 가정
        </button>
      </div>
    </div>
  )
}
