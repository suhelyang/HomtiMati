import Ring from '../components/Ring.jsx'
import ScoreTimeline from '../components/ScoreTimeline.jsx'
import { GHOST_BY_ID } from '../data/ghosts.js'
import { BADGES } from '../data/badges.js'

// 요가 도전 결과(§12.7). 헬스 Result의 CSS/컴포넌트(ScoreTimeline·Ring)를 공유한다.
export default function ChallengeResult({ session, result, onRestart }) {
  const { profile, exercise } = session
  const { elapsed = 0, score = 0, avgStability = 0, samples = [], broken = {}, badges = [] } = result || {}

  const today = GHOST_BY_ID.today
  const vsToday = Math.round(score - today.finalScore) // 오늘 최고 대비(±)

  // 획득 뱃지: 도전 중 획득분 + streak_7(Result 진입 시 7일차 달성 연출, §12.6)
  const earned = [...badges, { id: 'streak_7' }]
  const earnedMap = Object.fromEntries(earned.map((e) => [e.id, e]))

  // 주간 리그 순위표(하드코딩). 내 점수로 순위가 갈려 시연에 인과가 생긴다.
  const others = [
    { name: '민준', score: 4120 },
    { name: '서연', score: 3480 },
    { name: '지후', score: 2760 },
    { name: '하은', score: 2210 },
    { name: '도윤', score: 1890 },
  ]
  const league = [...others, { name: profile?.name || '나', score, me: true }].sort((a, b) => b.score - a.score)
  const myRank = league.findIndex((r) => r.me) + 1

  return (
    <div className="screen result-screen">
      <div className="result-header">
        <h1 className="screen-title small">도전을 마쳤습니다</h1>
        <span className="result-sub">
          {profile ? `${profile.emoji} ${profile.name}` : ''} · {exercise.name} 도전 · 오늘
        </span>
      </div>

      <div className="result-scroll">
        {/* 지표 카드(§12.7) */}
        <div className="metric-grid">
          <MetricCard value={`${Math.floor(elapsed)}초`} label="유지 시간" />
          <MetricCard value={`${score.toLocaleString()}점`} label="최종 점수" />
          <MetricCard value={`${Math.round(avgStability)}%`} label="평균 안정도" tag="측정" />
          <MetricCard
            value={`${vsToday >= 0 ? '+' : ''}${vsToday.toLocaleString()}`}
            label={`오늘 1위(${today.user}) 대비`}
            tone={vsToday >= 0 ? 'up' : 'down'}
          />
        </div>

        {/* 누적 점수 타임라인 리플레이 (고스트 포함) */}
        <section className="result-section">
          <h2 className="section-title">누적 점수 타임라인 <span className="measured">측정</span></h2>
          <div className="result-timeline">
            <ScoreTimeline samples={samples} broken={broken} />
          </div>
        </section>

        {/* 획득 뱃지 */}
        <section className="result-section">
          <h2 className="section-title">뱃지</h2>
          <div className="badge-grid">
            {BADGES.map((b) => {
              const got = earnedMap[b.id]
              const hiddenLocked = b.kind === 'hidden' && !got
              return (
                <div key={b.id} className={`badge-chip ${got ? 'earned' : 'locked'}`}>
                  <span className="badge-chip-icon">{hiddenLocked ? '❓' : b.icon}</span>
                  <span className="badge-chip-text">
                    <span className="badge-chip-name">{hiddenLocked ? '???' : b.name}</span>
                    <span className="badge-chip-desc">
                      {hiddenLocked
                        ? '숨겨진 뱃지'
                        : b.id === 'streak_7'
                          ? '7일차 달성!'
                          : got?.grade
                            ? `${got.grade} 등급`
                            : b.desc}
                    </span>
                  </span>
                  {got && <span className="badge-chip-new">NEW</span>}
                </div>
              )
            })}
          </div>
        </section>

        {/* 주간 리그 */}
        <section className="result-section">
          <h2 className="section-title">
            주간 리그 <span className="section-rank">{league.length}명 중 {myRank}위</span>
          </h2>
          <div className="league">
            {league.map((r, i) => (
              <div key={r.name} className={`league-row ${r.me ? 'me' : ''}`}>
                <span className="league-rank">{i + 1}</span>
                <span className="league-name">{r.name}{r.me ? ' (나)' : ''}</span>
                <span className="league-score">{r.score.toLocaleString()}점</span>
              </div>
            ))}
          </div>
        </section>

        {/* 다음 목표: 이번 달 1위 (온라인) */}
        <section className="result-section next-goal">
          <Ring
            pct={Math.min(100, (score / GHOST_BY_ID.month.finalScore) * 100)}
            color="#6f9bff"
            value={`${Math.round((score / GHOST_BY_ID.month.finalScore) * 100)}%`}
            label="이번 달 1위까지"
            size={132}
          />
          <p className="next-goal-text">
            다음 목표는 <b>이번 달 1위 {GHOST_BY_ID.month.user} 님의 {GHOST_BY_ID.month.finalScore.toLocaleString()}점</b>
            <br />
            ({GHOST_BY_ID.month.endSec}초 유지). 꾸준함이 뿌리를 내립니다 🌳
          </p>
        </section>
      </div>

      <button className="primary-btn result-restart" onClick={onRestart}>처음으로</button>
    </div>
  )
}

function MetricCard({ value, label, tag, tone }) {
  return (
    <div className="metric-card">
      <span className={`mc-value ${tone || ''}`}>{value}</span>
      <span className="mc-label">
        {label}
        {tag && <span className="mc-tag">{tag}</span>}
      </span>
    </div>
  )
}
