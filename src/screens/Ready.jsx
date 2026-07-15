import { useEffect } from 'react'
import useAudio from '../hooks/useAudio.js'

// 운동 시작 직전 준비 화면. 프로필에 신체 정보가 이미 있으므로 체중 측정은 하지 않는다.
// 매트가 발 접촉을 감지해 '올라섰음'만 확인하고, 안내 음성이 끝나면 시작한다(§1 정직한 감지 범위).
export default function Ready({ profile, onDone }) {
  const { play, stop } = useAudio()

  useEffect(() => {
    const el = play('ready.mp3')
    el?.addEventListener('ended', onDone, { once: true })
    const fb = setTimeout(onDone, 6000) // 안전장치
    return () => {
      el?.removeEventListener('ended', onDone)
      clearTimeout(fb)
      stop()
    }
  }, [onDone, play, stop])

  return (
    <div className="screen ready-screen">
      <h1 className="screen-title">매트에 올라서세요</h1>
      <div className="footprints">
        <span className="footprint filling">👣</span>
        <span className="footprint filling">👣</span>
      </div>
      <p className="scan-sub">{profile ? `${profile.name} 님 · ` : ''}발 위치를 확인하고 있습니다</p>
    </div>
  )
}
