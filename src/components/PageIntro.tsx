import { useEffect, useState } from 'react';
import { GraduationCap, Expand, Minimize } from 'lucide-react';

// 접근성/기능 수정: 원본은 '수업 전체 화면' 버튼에 onClick이 없어 눌러도 아무 반응이
// 없는 죽은 버튼이었다. 새 의존성 없이 브라우저 Fullscreen API로 연결했다.
// fullscreenchange 이벤트로 실제 상태를 추적해, 다른 방법(Esc 키 등)으로 전체 화면이
// 풀렸을 때도 버튼 라벨/아이콘이 실제 상태와 어긋나지 않게 했다.
export function PageIntro() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        /* 브라우저가 거부하거나 지원하지 않으면 조용히 무시 — 상태는 fullscreenchange로만 갱신 */
      });
    } else {
      document.exitFullscreen?.();
    }
  };

  return (
    <section className="title-row">
      <div>
        <h1>
          <GraduationCap />
          Tactile Lessons
        </h1>
        <p>촉각으로 배우고, 소리로 이해하는 촉각 학습 플랫폼</p>
      </div>
      <button className="outline" onClick={toggleFullscreen} aria-pressed={isFullscreen}>
        {isFullscreen ? <Minimize aria-hidden="true" /> : <Expand aria-hidden="true" />}
        {isFullscreen ? '전체 화면 종료' : '수업 전체 화면'}
      </button>
    </section>
  );
}
