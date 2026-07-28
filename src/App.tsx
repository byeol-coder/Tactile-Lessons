import { SiteHeader } from './components/SiteHeader';
import { PageIntro } from './components/PageIntro';
import { PlayerCard } from './components/LessonPlayer/PlayerCard';
import { SiteFooter } from './components/SiteFooter';
import './styles.css';

export function App() {
  return (
    <div className="app">
      <SiteHeader />
      <main className="page">
        <PageIntro />
        <PlayerCard />
      </main>
      <SiteFooter />
    </div>
  );
}
