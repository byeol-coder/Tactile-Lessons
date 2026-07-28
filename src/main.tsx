import { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, ChevronDown, Expand, Gamepad2, GraduationCap, Keyboard, Library, Map, Minus, MoreHorizontal, Plus, Search, Volume2, VolumeX } from 'lucide-react';
import './styles.css';

const steps = [
  { title: '오각형', description: '다섯 개의 변으로 이루어진 도형입니다.' },
  { title: '육각형', description: '여섯 개의 변으로 이루어진 도형입니다.' },
  { title: '팔각형', description: '여덟 개의 변으로 이루어진 도형입니다.' },
];
const lessons = ['생활 사물 읽기', '기초 도형과 촉각 기호', '동물 실루엣 찾기', '달 표면 탐험'];

function App() {
  const [step, setStep] = useState(0); const [muted, setMuted] = useState(false); const [zoom, setZoom] = useState(100); const [query, setQuery] = useState('');
  const visibleLessons = useMemo(() => lessons.filter(x => x.includes(query)), [query]);
  const current = steps[step];
  return <div className="app">
    <header className="site-header"><div className="header-inner"><strong className="wordmark"><span>TW</span> TactileWorlds</strong><nav aria-label="주요 메뉴"><a><Library />Tactile Image Bank</a><a><Gamepad2 />Dot Games</a><a><BookOpen />Dot Library</a><a><Map />Dot Maps</a><a className="active"><GraduationCap />Tactile Lessons</a></nav><div className="account"><button aria-label="언어 선택">◎</button><button className="pro">✦ Pro</button><button aria-label="알림">♧</button><button className="avatar" aria-label="내 계정">●</button></div></div></header>
    <main className="page"><section className="title-row"><div><h1><GraduationCap />Tactile Lessons</h1><p>촉각으로 배우고, 소리로 이해하는 촉각 학습 플랫폼</p></div><button className="outline"><Expand />수업 전체 화면</button></section>
      <section className="player-card" aria-label="Tactile Lessons 플레이어"><div className="mode-bar"><div className="mode-switch"><button className="selected">수업하기</button><button>학습과정</button></div><strong>생활 › 생활 사물 읽기</strong><span>· {step + 1}/3단계 · 60×40</span></div>
        <div className="player-grid"><aside className="sidebar"><label className="search"><Search /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="과목·주제 검색 (예: 태양계)" /></label><button className="search-button">검색</button><button className="sample"><Map />다른 샘플 보기</button><div className="guide"><strong>하나의 학습 주제를 손끝과 귀로 탐색하며 개념과 구조를 이해해요.</strong><ol><li>과목·주제를 검색하거나 샘플 학습 보기로 시작</li><li>주제에 맞는 수업을 둘러보며 핵심 개념 확인</li><li>닷패드를 연결하면 촉각으로 확인</li></ol></div>{query && <ul className="results">{visibleLessons.map(x => <li key={x}><button>{x}</button></li>)}</ul>}</aside>
          <section className="preview"><div className="preview-head"><strong>촉각 학습 미리보기 <span aria-label="정보">ⓘ</span></strong><span className="status-dot">● 현재 위치: 중앙</span></div><div className="dot-canvas" style={{ '--zoom': `${zoom / 100}` } as React.CSSProperties}><div className="dot-grid">{Array.from({ length: 2400 }, (_, i) => <i key={i} className={Math.abs((i % 60) - 30) < 4 && Math.abs(Math.floor(i / 60) - 20) < 4 && (i % 3 === 0) ? 'raised' : ''} />)}</div></div><div className="preview-actions"><div><button aria-label="키보드 조작"><Keyboard /></button><button aria-label="미리보기 확대"><Expand /></button><button aria-pressed={muted} aria-label={muted ? '음성 켜기' : '음성 끄기'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX /> : <Volume2 />}</button></div><div className="control-bar"><span>⠿</span><button>끌어서 이동</button><button onClick={() => setZoom(100)}>중앙으로</button></div><div className="zoom"><button onClick={() => setZoom(Math.max(70, zoom - 10))}><Minus /></button><output>{zoom}%</output><button onClick={() => setZoom(Math.min(150, zoom + 10))}><Plus /></button><button onClick={() => setZoom(130)}>맞춤</button></div></div></section>
          <aside className="info-panel"><div className="tabs"><button className="active">학습 정보</button><button>DotPad</button></div><section className="steps"><small>단계</small>{steps.map((item, i) => <button key={item.title} className={i === step ? 'step active' : 'step'} onClick={() => setStep(i)}><b>{i + 1}</b>{item.title}</button>)}</section><section className="audio"><small>음성 안내</small><p>{current.description}</p><button><Volume2 />설명 듣기</button><button><Volume2 />전체 개요 듣기</button></section><section className="dotpad"><small>현재 단계의 DotPad 출력</small><div className="braille" aria-label={`${current.title} 점자 미리보기`}>{Array.from({ length: 60 }, (_, i) => <i className={i % 3 === 0 || i % 7 === 0 ? 'on' : ''} key={i} />)}</div></section></aside>
        </div></section></main>
    <footer><strong><span>TW</span> TactileWorlds</strong><div className="footer-links">{[['Tactile Worlds','소개','문의하기'],['Tactile Image Bank','둘러보기','요청 게시판','활동 피드','가격'],['Dot Games','게임 둘러보기','게임 만들기'],['Dot Library','도서','자료 변환','내 서재','구독 안내'],['Dot Maps','둘러보기','경로 안내'],['Tactile Lessons','수업 둘러보기','교사용 안내']].map(group => <section key={group[0]}><b>{group[0]}</b>{group.slice(1).map(x => <a key={x}>{x}</a>)}</section>)}</div><div className="legal">© Dot Inc. · Tactile Worlds <span>이용약관　 개인정보 처리방침　 Made for tactile literacy</span></div></footer>
  </div>;
}
createRoot(document.getElementById('root')!).render(<App />);
