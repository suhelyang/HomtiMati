// 뱃지 획득 토스트(§12.6): 화면 우하단 슬라이드-인 (아이콘 + 이름 + 등급).
// 표시/숨김은 useBadgeQueue가 제어 — 여기선 current가 있으면 렌더만 한다.
export default function BadgeToast({ badge }) {
  if (!badge) return null
  return (
    <div className="badge-toast" key={badge.key}>
      <span className="badge-toast-icon">{badge.icon}</span>
      <span className="badge-toast-text">
        <span className="badge-toast-title">뱃지 획득 · {badge.name}</span>
        <span className="badge-toast-desc">
          {badge.grade ? `${badge.grade} 등급` : badge.desc}
        </span>
      </span>
    </div>
  )
}
