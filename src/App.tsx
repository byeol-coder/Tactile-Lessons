import { SkipToContent } from './components/layout/SkipToContent';
import { TactileWorldHeader } from './components/layout/TactileWorldHeader';
import { PageIntro } from './components/PageIntro';
import { PlayerCard } from './components/LessonPlayer/PlayerCard';
import { TactileWorldFooter } from './components/layout/TactileWorldFooter';
import './styles.css';

export function App() {
  return (
    <div className="app">
      {/* P6-1: 본문으로 건너뛰기. DOM상 가장 먼저 렌더링되는 포커스 가능 요소다. */}
      <SkipToContent />
      <TactileWorldHeader />
      {/* tabIndex={-1}: 스킵 링크가 href="#main-content"로 이동했을 때, 브라우저가
          이 요소를 실제로 포커스하게 하기 위해 필요하다. main은 원래 포커스
          가능한 요소가 아니라서 tabIndex 없이는(특히 Safari 등에서) 화면만
          스크롤되고 포커스는 body에 남아, 이어지는 Tab이 다시 문서 맨 앞부터
          시작해버릴 수 있다 — 스킵 링크의 실효성을 위해 필요한 최소 추가다. */}
      <main className="page" id="main-content" tabIndex={-1}>
        <PageIntro />
        <PlayerCard />
      </main>
      <TactileWorldFooter />
    </div>
  );
}
