import { useState } from 'react';
import { packs } from '../../data';
import type { LessonPack } from '../../data';
import { Sidebar } from './Sidebar';
import { Preview } from './Preview';
import { InfoPanel } from './InfoPanel';

type Mode = 'lesson' | 'curriculum';

// 원본은 '수업하기' / '학습과정' 버튼에도 onClick이 없어 눌러도 아무 일도 일어나지 않았다.
// '학습과정'에 연결할 실제 커리큘럼 데이터는 아직 없으므로(리서치 단계에서 확인된 미확정 사항),
// 최소한 눌렀을 때 상태가 바뀌고 정직한 "준비 중" 안내가 보이도록 구현했다.
export function PlayerCard() {
  const [mode, setMode] = useState<Mode>('lesson');
  const [lessonIndex, setLessonIndex] = useState(() => Math.max(0, packs.findIndex((pack) => pack.title === '동물 실루엣 찾기')));
  const [step, setStep] = useState(0);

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
          <Sidebar currentLesson={currentLesson} onSelectLesson={selectLesson} onSampleLesson={showNextSample} />
          <Preview pack={currentLesson} page={currentLesson.pages[step]} />
          <InfoPanel pack={currentLesson} step={step} onStepChange={setStep} />
        </div>
      ) : (
        <div className="curriculum-placeholder">
          <p>학습과정 보기는 준비 중입니다. 커리큘럼 데이터가 연결되면 단계별 학습 로드맵이 이 화면에 표시됩니다.</p>
        </div>
      )}
    </section>
  );
}
