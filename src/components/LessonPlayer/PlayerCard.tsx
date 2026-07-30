import { useEffect, useRef, useState } from 'react';
import { packs } from '../../data';
import type { LessonPack } from '../../data';
import { Sidebar } from './Sidebar';
import { Preview } from './Preview';
import { InfoPanel } from './InfoPanel';
import { LessonStage } from './LessonStage';

type Mode = 'lesson' | 'curriculum';

// 수업 진행 상태: 시작 전 안내 → 단계별 진행 → 완료. P3에서 새로 도입.
export type Stage = 'intro' | 'progress' | 'complete';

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
  const [stage, setStage] = useState<Stage>('intro');
  // 단계 이동 안내 전용 상태. step 값에서 자동으로 파생하지 않는다 — 그렇게 하면 stage가
  // intro/complete에서 progress로 바뀌는 순간에도(내부적으로 step이 0으로 세팅되므로)
  // 함께 값이 채워져, 그 전환에서 이미 움직이는 제목 포커스 안내와 겹쳐 발화된다. 대신
  // "이전/다음/직접 선택"으로 사용자가 실제로 단계를 이동한 시점에만 이 값을 채우고,
  // 화면 전환(시작/재시작/개요 복귀/완료/수업 변경)에서는 명시적으로 빈 문자열로 비운다.
  const [announcement, setAnnouncement] = useState('');
  const isCompact = useIsCompact();

  const currentLesson = packs[lessonIndex];
  const totalSteps = currentLesson.pages.length;
  const isLastStep = step === totalSteps - 1;

  const announceStep = (index: number) => {
    setAnnouncement(`${index + 1}/${totalSteps}단계 · ${currentLesson.pages[index].title}`);
  };

  // 화면 전환(시작 전 → 진행 중 → 완료) 시 각 화면의 제목으로 포커스를 옮기기 위한 참조.
  // intro/complete는 LessonStage가 배타적으로 렌더링하므로 참조 하나를 같이 쓴다.
  const stageTitleRef = useRef<HTMLHeadingElement>(null);
  const progressTitleRef = useRef<HTMLHeadingElement>(null);
  const isFirstStageRender = useRef(true);

  // 이 효과는 오직 stage가 바뀔 때만 실행된다(의존성 배열에 step은 넣지 않음) — 단계 이동
  // (이전/다음/직접 선택)만으로는 포커스를 옮기지 않고, 화면 자체가 바뀌는 큰 전환에서만
  // 제목으로 포커스를 이동한다. 첫 렌더링(페이지 최초 진입)에서는 사용자가 아직 아무 동작도
  // 하지 않았으므로 포커스를 강제로 빼앗지 않는다.
  useEffect(() => {
    if (isFirstStageRender.current) {
      isFirstStageRender.current = false;
      return;
    }
    const target = stage === 'progress' ? progressTitleRef.current : stageTitleRef.current;
    target?.focus();
  }, [stage]);

  const selectLesson = (lesson: LessonPack) => {
    const index = packs.findIndex((pack) => pack.id === lesson.id);
    if (index >= 0) setLessonIndex(index);
    setStep(0);
    setStage('intro');
    setAnnouncement('');
  };

  const showNextSample = () => {
    setLessonIndex((i) => (i + 1) % packs.length);
    setStep(0);
    setStage('intro');
    setAnnouncement('');
  };

  const startLesson = () => {
    setStep(0);
    setStage('progress');
    setAnnouncement('');
  };

  // 이전/다음/직접 선택 — 사용자가 실제로 단계를 이동시킨 경우에만 announcement를 채운다.
  // 포커스는 옮기지 않는다(화면 전환이 아니라 같은 화면 안에서의 이동이므로).
  const goPrev = () => {
    const next = Math.max(0, step - 1);
    setStep(next);
    announceStep(next);
  };
  const goNext = () => {
    const next = Math.min(totalSteps - 1, step + 1);
    setStep(next);
    announceStep(next);
  };
  const selectStep = (index: number) => {
    setStep(index);
    announceStep(index);
  };
  // 마지막 단계에서 "다음"을 누르면 존재하지 않는 단계로 잠시 넘어갔다가 완료되는 게 아니라,
  // step은 그대로 두고 stage만 곧바로 'complete'로 전환한다.
  const completeLesson = () => {
    setStage('complete');
    setAnnouncement('');
  };
  const restartFromStep0 = () => {
    setStep(0);
    setStage('progress');
    setAnnouncement('');
  };
  // 개요로 돌아가면 상단 "n/N단계" 표시가 방금 완료한 마지막 단계 번호로 남아 있지
  // 않도록 단계 표시도 함께 초기화한다(어차피 "수업 시작"을 다시 누르면 0으로
  // 강제 초기화되므로 기능상 영향은 없고, 화면 정보의 일관성만 맞춘다).
  const backToOverview = () => {
    setStep(0);
    setStage('intro');
    setAnnouncement('');
  };

  // 세 컴포넌트에 고정 key를 줘서, 화면 폭이 바뀌어 순서가 뒤바뀌어도 React가 같은
  // 인스턴스로 계속 인식하게 한다(key 없이 순서만 바꾸면 타입이 같은 자리에 없어져 매번
  // 새로 마운트되고, 검색어·확대 배율·선택된 탭 같은 상태가 폭이 바뀔 때마다 초기화된다 —
  // 태블릿 회전처럼 이 경계를 오가는 실제 상황에서 특히 문제가 됨).
  const sidebar = (
    <Sidebar
      key="sidebar"
      currentLesson={currentLesson}
      onSelectLesson={selectLesson}
      onSampleLesson={showNextSample}
      // P7: 완료 화면에서는 수업 목록이 필요 없다. 네이티브 hidden으로 grid 공간·접근성
      // 트리·Tab 순서에서 함께 제외하되, 컴포넌트 자체는 계속 마운트해 검색어 등
      // 내부 상태를 그대로 보존한다.
      hidden={stage === 'complete'}
    />
  );
  // P7: InfoPanel.tsx는 이번 작업의 수정 허용 파일이 아니므로 컴포넌트 내부를 바꾸지
  // 않는다. 대신 이 wrapper에만 네이티브 hidden을 적용해 progress가 아닌 상태에서
  // grid 공간·접근성 트리·Tab 순서에서 제외한다 — key를 wrapper로 옮겨 isCompact
  // 전환 시 React가 계속 같은 인스턴스로 인식하게 한다(Sidebar/main과 동일한 패턴).
  const infoSlot = (
    <div key="info" className="info-panel-slot" hidden={stage !== 'progress'}>
      <InfoPanel pack={currentLesson} step={step} onStepChange={selectStep} stage={stage} />
    </div>
  );
  const main =
    stage === 'progress' ? (
      <Preview
        key="stage-main"
        pack={currentLesson}
        page={currentLesson.pages[step]}
        step={step}
        totalSteps={totalSteps}
        isLastStep={isLastStep}
        onPrev={goPrev}
        onNext={goNext}
        onComplete={completeLesson}
        titleRef={progressTitleRef}
      />
    ) : (
      <LessonStage
        key="stage-main"
        pack={currentLesson}
        variant={stage === 'complete' ? 'complete' : 'intro'}
        titleRef={stageTitleRef}
        onStart={startLesson}
        onRestartFromStep0={restartFromStep0}
        onBackToOverview={backToOverview}
      />
    );
  // P7 구조 개선: main(Preview/LessonStage)과 infoSlot을 하나의 "메인 콘텐츠" 그룹으로
  // 묶는다. 이 그룹의 내부 순서(main → info)는 항상 고정이라 isCompact에 따라 바뀌지
  // 않고, isCompact는 오직 이 그룹 전체와 sidebar 사이의 순서만 바꾼다(아래 참고) —
  // Sidebar와 InfoPanel이 같은 레벨의 독립된 열처럼 보이지 않게 하기 위한 구조다.
  const playerMain = (
    <div key="player-main" className="player-main">
      {main}
      {infoSlot}
    </div>
  );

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
        {/* P7: 조작 영역(모드 전환)과 정보 영역(수업 식별·진행 상태)을 wrapper로 분리.
            상태 텍스트는 stage에 따라 달라진다 — 완료 후에도 마지막 단계 번호("5/5단계")가
            그대로 남지 않도록 stage별로 다른 문구를 쓴다. */}
        <div className="mode-bar-info">
          <strong>{currentLesson.subject} › {currentLesson.title}</strong>
          <span>
            {stage === 'intro' && `총 ${totalSteps}단계 · ${currentLesson.grid.w}×${currentLesson.grid.h}`}
            {stage === 'progress' && `${step + 1}/${totalSteps}단계 · ${currentLesson.grid.w}×${currentLesson.grid.h}`}
            {stage === 'complete' && `수업 완료 · 총 ${totalSteps}단계 · ${currentLesson.grid.w}×${currentLesson.grid.h}`}
          </span>
        </div>
      </div>

      {/* 단계 이동을 알리는 단 하나의 aria-live 영역. step 값에서 자동으로 파생하지 않고
          별도 상태(announcement)를 이전/다음/직접 선택 핸들러에서만 채운다 — 그래야 수업
          시작·재시작·개요 복귀처럼 stage가 바뀌면서 화면 제목으로 포커스가 이동하는 순간에는
          이 영역이 비어 있어(announcement===''), 제목 포커스 안내와 중복 발화되지 않는다. */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      {mode === 'lesson' ? (
        // P7 구조 개선: 바깥은 "Sidebar | 메인 콘텐츠" 2열로 단순화하고, Preview+InfoPanel
        // 2열은 메인 콘텐츠 내부(.player-main)에만 존재한다 — Sidebar와 InfoPanel이 같은
        // 레벨의 독립된 3열처럼 보이지 않게 하기 위해서다. data-stage로 intro/progress/
        // complete별 열 구성을 styles.css의 [data-stage='...'] 선택자에서 분리해 관리한다.
        <div className="player-grid" data-stage={stage}>
          {isCompact ? (
            <>
              {playerMain}
              {sidebar}
            </>
          ) : (
            <>
              {sidebar}
              {playerMain}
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
