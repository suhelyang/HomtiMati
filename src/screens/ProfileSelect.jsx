import { useEffect } from 'react'
import useAudio from '../hooks/useAudio.js'

// 첫 화면: 프로필 선택. 매트를 가정에서 공유하는 시나리오.
// 프로필 4개 이상이면 한 줄에 3개씩 배치 후 아래로 스크롤(카드 크기 유지).
export default function ProfileSelect({ profiles, onSelect, onCreate }) {
  const { play } = useAudio()
  useEffect(() => {
    play('choose profile.mp3')
  }, [play])

  return (
    <div className="screen profile-screen">
      <h1 className="screen-title">프로필을 선택하세요</h1>

      <div className="profile-grid">
        {profiles.map((p) => (
          <button key={p.id} className="profile-card" onClick={() => onSelect(p)}>
            <span className="profile-emoji">{p.emoji}</span>
            <span className="profile-name">{p.name}</span>
            <span className="profile-meta">{p.age}세 · {p.height}cm</span>
          </button>
        ))}
      </div>

      <div className="profile-footer">
        <button className="create-profile-btn" onClick={onCreate}>＋ 프로필 생성</button>
      </div>
    </div>
  )
}
