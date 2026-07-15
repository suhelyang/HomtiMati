// 디스플레이 베젤 프레임: 모든 "제품 화면"을 감싼다.
// 프레임 안 = 실제 제품 UI. 프레임 바깥(회색 영역) = 시연용 시뮬레이터.
export default function DisplayFrame({ children }) {
  return (
    <div className="display-frame">
      <div className="display-screen">{children}</div>
    </div>
  )
}
