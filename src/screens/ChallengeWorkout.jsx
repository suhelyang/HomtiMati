import PoseOverlay from '../components/PoseOverlay.jsx'

// 요가 도전 모드 화면(§12.4) — 5단계 뼈대.
// 진입 플로우 검증용 레이아웃과 '도전 종료' 경로만 제공한다.
// 점수 엔진·누적 점수 타임라인(§12.3·12.6)과 결함 주입(§12.5, tree_wobble/tree_foot_down),
// 2배속 토글, 뱃지·경신 연출은 6~8단계에서 구현한다.
export default function ChallengeWorkout({ session, onEnd }) {
  const { exercise } = session
  const poseImage = exercise.poseImages?.[0] || '3D나무1'

  return (
    <div className="screen workout-screen challenge-screen">
      {/* 상단 바: 운동명 · 경과 시간 · 누적 점수 (값은 6단계 점수 엔진에서 채운다) */}
      <div className="workout-topbar">
        <span className="wt-name">🌳 {exercise.name} 도전</span>
        <span className="wt-time">⏱ 00:00</span>
        <span className="wt-count">0점</span>
        <div className="wt-controls">
          <button className="wt-ctrl stop" onClick={onEnd}>■ 도전 종료</button>
        </div>
      </div>

      {/* 본문 3분할 (30 / 40 / 30) */}
      <div className="workout-body challenge-body">
        <div className="wb-pose">
          <PoseOverlay image={poseImage} active={false} />
        </div>
        <div className="wb-graph placeholder-box">
          누적 점수 타임라인
          <br />
          <small>6단계에서 구현 · 고정 X축 · 고스트 2선(오늘/30일 최고)</small>
        </div>
        <div className="wb-balance placeholder-box">
          안정도 게이지 · 접촉점
          <br />
          <small>6~7단계에서 구현</small>
        </div>
      </div>

      {/* 하단 큐 배너 */}
      <div className="cue-banner ok">한 발로 균형을 잡고 자세를 유지하세요</div>
    </div>
  )
}
