// 결함 주입 시뮬레이터 (DisplayFrame 바깥에 배치 — 제품 UI 아님).
// 현재 운동의 결함 버튼(2개) + 정상 복귀 + 시연 편의 '운동 마침 가정'.
// challenge 프롭이 있으면 요가 도전 모드 전용 버튼(흔들림/반대발 + 2배속 토글, §12.5)을 표시.
export default function InjectPanel({ exercise, defects, activeDefectId, onInject, onRecover, onSkip, challenge }) {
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

  // ── 요가 도전 모드(§12.5) ──
  if (challenge) {
    const { wobbling, ended, speed, onWobble, onFootDown, onToggleSpeed } = challenge
    return (
      <div className="inject-panel">
        <div className="inject-label">
          ⚙ 센서 입력 시뮬레이터 <span>(시연용 — 실제 제품에는 없음)</span> · {exercise.name} 도전
        </div>
        <div className="inject-buttons">
          <button
            className={`sim-btn defect ${wobbling ? 'on' : ''}`}
            title="지지발 압력중심(COP)이 흔들려 안정도 하락 → 점수 적립 정지(4초 후 자동 안정)"
            onClick={onWobble}
            disabled={wobbling || ended}
          >
            흔들림 발생
          </button>
          <button
            className="sim-btn defect"
            title="반대발 접촉 → 접촉점 2개 감지 → 도전 종료(진행 중 이벤트에 우선)"
            onClick={onFootDown}
            disabled={ended}
          >
            반대발 내려놓음
          </button>
          <span className="inject-divider" />
          <button
            className={`sim-btn speed ${speed !== 1 ? 'on' : ''}`}
            title="리허설용 배속 (경과 시간·점수·고스트에 동일 적용)"
            onClick={onToggleSpeed}
          >
            ⏩ {speed}배속
          </button>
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
