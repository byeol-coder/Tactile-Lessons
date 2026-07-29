/**
 * "본문으로 건너뛰기" 링크. 이번 프로젝트에는 이전까지 전혀 없었다(P5까지 전체
 * grep 결과 0건). tactile-world-shared-ui.zip의 헤더에는 이미 있던 패턴이라 P6에서
 * 참고했지만, 배경색은 ZIP의 #ff4f00이 아니라 이 프로젝트의 접근성 강조색
 * #c43d00을 그대로 쓴다(흰 텍스트 조합이므로 새 대비 계산 없이 기존에 이미
 * 검증된 값을 재사용).
 *
 * App.tsx에서 가장 먼저 렌더링되는 요소로 배치해, DOM상 첫 번째로 포커스 가능한
 * 요소가 되게 한다. href="#main-content"는 App.tsx의 <main id="main-content">와
 * 연결된다.
 */
export function SkipToContent() {
  return (
    <a className="tw-shell-skip-link" href="#main-content">
      본문으로 건너뛰기
    </a>
  );
}
