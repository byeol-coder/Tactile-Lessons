import { useEffect, useState } from 'react';
import { packs } from '../../data';
import type { LessonPack } from '../../data';
import { Sidebar } from './Sidebar';
import { Preview } from './Preview';
import { InfoPanel } from './InfoPanel';

type Mode = 'lesson' | 'curriculum';

// 이 폭 이하에서는 .player-grid가 3열 그리드 대신 세로 스택으로 바뀐다(styles.css의
// 동일한 max-width:1100px 미디어쿼리와 반드시 같은 값을 써야 한다 — 시각 순서와 아래
// DOM 순서가 어긋나지 않으려면 "언제 스택으로 바뀌는지"가 CSS와 JS 양쪽에서 같아야 함).
const COMPACT_QUERY = '(max-width: 1100px)';

// 모바일/좁은 화면에서 미리보기·정보 패널이 수업 목록보다 먼저 보이도록 DOM 순서 자체를
// 바꾼다. CSS order만 바꾸면 "보이는 순서"와 "Tab으로 이동하는 순서"가 어긋나는데(포커스
// 순서는 항상 DOM 순서를 따르고 시각적 order는 무시함), 그러면 스크린리더/키보드 사용자는
// 화면에 보이는 것과 다른 순서로 초점이 이동해 혼란스럽다. 그래서 실제 컴포넌트 순서를
// 두 갈래로 분기했다 — 각 화면 폭에서 시각 순서 = DOM 순서 = 포커스 순서가 항상 같다.
function useIsCompact() {
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(COMPACT_QUERY).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(COMPACT_QUERY);
    const onChange = () => setIsCompact(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isCompact;
}

// 원본은 '수업하기' / '학습과정' 버튼에도 onClick이 없어 눌러도 아무 일도 일어나지 않았다.
// '학습과정'에 연결할 실제 커리큘럼 데이터는 아직 없으므로(리서치 단계에서 확인된 미확정 사항),
// 최소한 눌렀을 때 상태가 바뀌고 정직한 "준비 중" 안내가 보이도록 구현했다.
export function PlayerCard() {
  const [mode, setMode] = useState<Mode>('lesson');
  const [lessonIndex, setLessonIndex] = useState(() => Math.max(0, packs.findIndex((pack) => pack.title === '동물 실루엣 찾기')));
  const [step, setStep] = useState(0);
  const isCompact = useIsCompact();

  const currentLesson = packs[lessonIndex];

  const selectLesson = (lesson: LessonPack) => {
    const index = packs.findIndex((pack) => pack.id === lesson.id);
    if (index >= 0) setLessonIndex(index);
    setStep(0);
  };

  const showNextSample = () => {
    setLessonIndex((i) => (i + 1) % packs.length);
    setStep(0);
  };

  // 세 컴포넌트에 고정 key를 줘서, 화면 폭이 바뀌어 순서가 뒤바뀌어도 React가 같은
  // 인스턴스로 계속 인식하게 한다(key 없이 순서만 바꾸면 타입이 같은 자리에 없어져 매번
  // 새로 마운트되고, 검색어·확대 배율·선택된 탭 같은 상태가 폭이 바뀔 때마다 초기화된다 —
  // 태블릿 회전처럼 이 경계를 오가는 실제 상황에서 특히 문제가 됨).
  const sidebar = <Sidebar key="sidebar" currentLesson={currentLesson} onSelectLesson={selectLesson} onSampleLesson={showNextSample} />;
  const preview = <Preview key="preview" pack={currentLesson} page={currentLesson.pages[step]} />;
  const info = <InfoPanel key="info" pack={currentLesson} step={step} onStepChange={setStep} />;

  return (
    <section className="player-card" aria-label="Tactile Lessons 플레이어">
      <div className="mode-bar">
        <div className="mode-switch">
          <button className={mode === 'lesson' ? 'selected' : undefined} onClick={() => setMode('lesson')}>
            수업하기
          </button>
          <button
            className={mode === 'curriculum' ? 'selected' : undefined}
            onClick={() => setMode('curriculum')}
          >
            학습과정
          </button>
        </div>
        <strong>{currentLesson.subject} › {currentLesson.title}</strong>
        <span>
          · {step + 1}/{currentLesson.pages.length}단계 · {currentLesson.grid.w}×{currentLesson.grid.h}
        </span>
      </div>

      {mode === 'lesson' ? (
        <div className="player-grid">
          {isCompact ? (
            <>
              {preview}
              {info}
              {sidebar}
            </>
          ) : (
            <>
              {sidebar}
              {preview}
              {info}
            </>
          )}
        </div>
      ) : (
        <div className="curriculum-placeholder">
          <p>학습과정 보기는 준비 중입니다. 커리큘럼 데이터가 연결되면 단계별 학습 로드맵이 이 화면에 표시됩니다.</p>
        </div>
      )}
    </section>
  );
}
