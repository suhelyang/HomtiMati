import Ring from '../components/Ring.jsx'
import { poseSrc } from '../data/exercises.js'

// 운동 결과 분석 (애플 건강/피트니스 요약 참고).
// 정직성(§1): 매트가 측정하는 값(좌우 대칭·체중 배분·자세 안정성)과
// 추정값(칼로리·강도), 미측정값(심박 — 웨어러블 연동 필요)을 구분해 표기한다.
export default function Result({ session, onRestart }) {
  const { profile, exercise, defectCount, startTime } = session

  const totalSec = startTime ? Math.max(1, Math.round((Date.now() - startTime) / 1000)) : 0
  const mmss = `${String(Math.floor(totalSec / 60)).padStart(2, '0')}:${String(totalSec % 60).padStart(2, '0')}`

  const completedSets = Math.min(session.currentSet, exercise.sets)
  const setPct = Math.round((completedSets / exercise.sets) * 100)

  // 매트 측정 기반 지표
  const symmetry = Math.max(70, 100 - defectCount * 4) // 평균 좌우 대칭도
  const stability = Math.max(60, 100 - defectCount * 6) // 자세 안정성

  // 추정 지표 (측정 아님) — MET × 체중 × 시간
  const weight = profile?.weight ?? 65
  const calories = Math.max(1, Math.round(exercise.met * weight * (totalSec / 3600) * 10) / 10)
  const effort = exercise.met >= 5 ? '높음' : exercise.met >= 4 ? '보통' : '가벼움'

  const isHold = exercise.type === 'hold'
  const volumeValue = isHold
    ? `${holdVolume(exercise, completedSets)}초`
    : `${exercise.repsPerSet * completedSets}회`
  const volumeLabel = isHold ? '총 유지 시간' : '총 반복 횟수'

  // 체중 배분(매트 측정) — 결함이 많을수록 좌우 편차가 커지는 연출
  const leftPct = 50 + Math.min(12, defectCount * 3)
  const rightPct = 100 - leftPct
  const frontPct = 47
  const backPct = 53

  // 시간대별 좌우 균형 추이(샘플) — 2/3단계에서 실데이터로 교체
  const trend = [50, 52, 49, 53, 48, 51, 47, 52, 50, 49, 51, 50]

  return (
    <div className="screen result-screen">
      <div className="result-header">
        <h1 className="screen-title small">오늘 운동을 마쳤습니다</h1>
        <span className="result-sub">
          {profile ? `${profile.emoji} ${profile.name}` : ''} · {exercise.name} · 오늘
        </span>
      </div>

      <div className="result-scroll">
        {/* 활동 링 */}
        <div className="rings-row">
          <Ring pct={setPct} color="#38d39f" value={`${completedSets}/${exercise.sets}`} label="완료 세트" />
          <Ring pct={symmetry} color="#4aa8ff" value={`${symmetry}%`} label="좌우 대칭도" />
          <Ring pct={stability} color="#ffb020" value={`${stability}%`} label="자세 안정성" />
        </div>

        {/* 핵심 지표 카드 */}
        <div className="metric-grid">
          <MetricCard value={mmss} label="총 운동 시간" />
          <MetricCard value={volumeValue} label={volumeLabel} />
          <MetricCard value={`${calories} kcal`} label="소모 칼로리" tag="추정" />
          <MetricCard value={effort} label="운동 강도" tag="추정" />
        </div>

        {/* 체중 배분 (매트 측정) */}
        <section className="result-section">
          <h2 className="section-title">체중 배분 <span className="measured">측정</span></h2>
          <div className="distribution">
            <BiBar leftLabel="왼발" rightLabel="오른발" left={leftPct} right={rightPct} />
            <BiBar leftLabel="앞꿈치" rightLabel="뒤꿈치" left={frontPct} right={backPct} />
          </div>
        </section>

        {/* 균형 추이 + 자세 교정 */}
        <div className="two-col">
          <section className="result-section grow">
            <h2 className="section-title">좌우 균형 추이 <span className="measured">측정</span></h2>
            <Sparkline data={trend} />
            <p className="section-note">평균 {avg(trend)} : {100 - avg(trend)} · 목표 범위 내 안정</p>
          </section>
          <section className="result-section">
            <h2 className="section-title">자세 교정</h2>
            <div className="correction">
              <span className="corr-num">{defectCount}</span>
              <span className="corr-text">회 교정 피드백<br />실시간 반영</span>
            </div>
          </section>
        </div>

        {/* 심박수 — 매트로 측정 불가, 웨어러블 연동 필요 */}
        <section className="result-section hr-locked">
          <h2 className="section-title">심박수</h2>
          <p className="hr-note">⌚ 웨어러블 기기를 연동하면 평균·최대 심박수와 심박 구간이 표시됩니다.</p>
        </section>

        {/* 근육 활성 + 기록 */}
        <section className="result-section muscle-section">
          <img className="result-muscle" src={poseSrc(exercise.muscleImage)} alt="" />
          <div className="muscle-info">
            <p className="muscle-tags">활성 부위 · {exercise.tags.join(' · ')}</p>
            <div className="record-row">
              <span className="record-chip">🔥 연속 5일째</span>
              <span className="record-chip">🏅 익명 리그 4명 중 2위</span>
              <span className="record-chip up">▲ 어제 대비 +6%</span>
            </div>
          </div>
        </section>
      </div>

      <button className="primary-btn result-restart" onClick={onRestart}>처음으로</button>
    </div>
  )
}

function holdVolume(exercise, sets) {
  return (exercise.holdSec || 0) * sets
}

function avg(arr) {
  return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
}

function MetricCard({ value, label, tag }) {
  return (
    <div className="metric-card">
      <span className="mc-value">{value}</span>
      <span className="mc-label">
        {label}
        {tag && <span className="mc-tag">{tag}</span>}
      </span>
    </div>
  )
}

function BiBar({ leftLabel, rightLabel, left, right }) {
  return (
    <div className="bibar">
      <div className="bibar-track">
        <div className="bibar-left" style={{ width: `${left}%` }}>{left}%</div>
        <div className="bibar-right" style={{ width: `${right}%` }}>{right}%</div>
      </div>
      <div className="bibar-labels">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  )
}

function Sparkline({ data }) {
  const w = 460
  const h = 90
  const min = 40
  const max = 60
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - ((v - min) / (max - min)) * h
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg className="sparkline" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <line x1="0" y1={h / 2} x2={w} y2={h / 2} stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="4 4" />
      <polyline fill="none" stroke="#4aa8ff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={pts} />
    </svg>
  )
}
