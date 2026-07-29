import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Volume2 } from 'lucide-react';
import type { LessonPack } from '../../data';
import type { Stage } from './PlayerCard';
import { getTeacherGuide } from '../../teacherGuides';

type Props = {
  pack: LessonPack;
  step: number;
  onStepChange: (index: number) => void;
  stage: Stage;
};

type Tab = 'info' | 'dotpad';
// 'step' = 현재 단계 설명 음성, 'overview' = 수업 전체 개요(legend) 음성.
// 같은 버튼을 다시 누르면 정지, 다른 버튼을 누르면 기존 음성을 취소하고 새로 재생한다.
type PlayingTarget = 'step' | 'overview' | null;

const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

// P5: 최소 ARIA Tabs 패턴 — 탭 순서/라벨을 한 곳에서 관리한다.
const TAB_ORDER: Tab[] = ['info', 'dotpad'];
const TAB_LABELS: Record<Tab, string> = { info: '학습 정보', dotpad: 'DotPad' };

// 원본은 '학습 정보' / 'DotPad' 탭 버튼에 onClick이 없어 항상 두 콘텐츠가 동시에
// 렌더링됐다(탭처럼 보이지만 전환되지 않음). 실제 상태를 연결해 탭이 콘텐츠를 바꾸도록 수정.
//
// 음성 버튼 접근성 수정: 원본은 '설명 듣기' / '전체 개요 듣기'에 onClick이 없어
// 눌러도 아무 반응이 없는 죽은 버튼이었다. 외부 TTS API나 새 오디오 자산이 없어서,
// 브라우저 내장 SpeechSynthesis(추가 의존성 없음)로 연결했다. 지원하지 않는
// 브라우저에서는 버튼을 숨기지 않고 disabled + 안내 문구로 상태를 명확히 알린다.
export function InfoPanel({ pack, step, onStepChange, stage }: Props) {
  const [tab, setTab] = useState<Tab>('info');
  const [playingTarget, setPlayingTarget] = useState<PlayingTarget>(null);
  const current = pack.pages[step];
  // packs.ts와 완전히 분리된 teacherGuides.ts에서 pack.id + page.id로만 조회한다.
  // 없으면 undefined — 이 경우 아래에서 "아직 제공되지 않음" 안내만 보여준다.
  const guide = getTeacherGuide(pack.id, current.id);
  const tabButtonRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ info: null, dotpad: null });

  // 수업/단계/화면(stage)이 바뀌면 이전 재생을 멈춘다 — 다른 단계 설명이 겹쳐 들리거나,
  // 시작 전·완료 화면으로 전환된 뒤에도 이전 단계 음성이 계속 흘러나오는 것을 방지한다.
  useEffect(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setPlayingTarget(null);
  }, [pack.id, step, stage]);

  // 화면을 떠날 때도 재생 중인 음성을 멈춘다.
  useEffect(() => {
    if (!speechSupported) return;
    return () => window.speechSynthesis.cancel();
  }, []);

  const speak = (text: string, which: Exclude<PlayingTarget, null>) => {
    if (!speechSupported) return;
    if (playingTarget === which) {
      // 재생 중인 버튼을 다시 누르면 정지만 한다.
      window.speechSynthesis.cancel();
      setPlayingTarget(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.onend = () => setPlayingTarget(null);
    utterance.onerror = () => setPlayingTarget(null);
    setPlayingTarget(which);
    window.speechSynthesis.speak(utterance);
  };

  // ARIA Tabs 키보드 패턴(자동 활성화 모델): 방향키/Home/End로 이동하면 그 자리에서
  // 바로 선택되고 포커스도 함께 옮겨간다. 선택된 탭만 tabIndex=0이므로 일반 Tab 키는
  // 그 버튼 하나만 거친 뒤 곧바로 활성 tabpanel 콘텐츠로 넘어간다 — 별도 처리 불필요.
  const focusTab = (next: Tab) => {
    setTab(next);
    tabButtonRefs.current[next]?.focus();
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TAB_ORDER.indexOf(tab);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusTab(TAB_ORDER[(index + 1) % TAB_ORDER.length]);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusTab(TAB_ORDER[(index - 1 + TAB_ORDER.length) % TAB_ORDER.length]);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusTab(TAB_ORDER[0]);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusTab(TAB_ORDER[TAB_ORDER.length - 1]);
    }
  };

  if (stage !== 'progress') {
    return (
      <aside className="info-panel">
        <section className="steps info-placeholder">
          <p>
            {stage === 'intro'
              ? '수업을 시작하면 이곳에 단계별 설명과 DotPad 출력이 표시됩니다.'
              : '수업이 끝났습니다. 다시 시작하면 단계별 설명이 다시 표시됩니다.'}
          </p>
        </section>
      </aside>
    );
  }

  return (
    <aside className="info-panel">
      <div className="tabs" role="tablist">
        {TAB_ORDER.map((id) => (
          <button
            key={id}
            ref={(el) => {
              tabButtonRefs.current[id] = el;
            }}
            id={`${id}-tab`}
            role="tab"
            type="button"
            aria-selected={tab === id}
            aria-controls={`${id}-tabpanel`}
            tabIndex={tab === id ? 0 : -1}
            className={tab === id ? 'active' : undefined}
            onClick={() => setTab(id)}
            onKeyDown={handleTabKeyDown}
          >
            {TAB_LABELS[id]}
          </button>
        ))}
      </div>

      {/* 두 tabpanel을 항상 DOM에 두고 네이티브 hidden으로만 전환한다(조건부 렌더링 대신).
          이렇게 하면 비활성 탭 버튼의 aria-controls가 가리키는 대상이 항상 실제로 DOM에
          존재한다. hidden 요소는 브라우저가 기본적으로 display:none 처리해 접근성
          트리·포커스 순서에서 함께 제외되므로 별도 코드 없이 안전하다. */}
      <div id="info-tabpanel" role="tabpanel" aria-labelledby="info-tab" hidden={tab !== 'info'}>
        {/* 탭 버튼(제어)과 tabpanel 제목(콘텐츠)의 역할을 분리하기 위한 h2 — 시각적으로는
            숨기고(sr-only) 스크린리더 heading 탐색에서만 만날 수 있게 한다. 탭 버튼 텍스트를
            그대로 반복하지만, 이건 "같은 단계 제목을 여러 heading에 반복"하는 것과는 다른
            문제(고정된 패널 이름일 뿐, 매 단계마다 바뀌는 제목이 아님)라 허용 범위로 판단했다. */}
        <h2 id="info-tabpanel-heading" className="sr-only">
          학습 정보
        </h2>
        <section className="steps" aria-labelledby="info-steps-heading">
          <h3 id="info-steps-heading" className="info-panel-heading">
            단계
          </h3>
          {pack.pages.map((item, i) => (
            <button
              key={item.title}
              className={i === step ? 'step active' : 'step'}
              aria-current={i === step ? 'step' : undefined}
              onClick={() => onStepChange(i)}
            >
              <b>{i + 1}</b>
              {item.title}
            </button>
          ))}
        </section>
        <section className="audio" aria-labelledby="info-audio-heading">
          <h3 id="info-audio-heading" className="info-panel-heading">
            음성 안내
          </h3>
          <p>{current.audio}</p>
          <button onClick={() => speak(current.audio, 'step')} disabled={!speechSupported} aria-pressed={playingTarget === 'step'}>
            <Volume2 aria-hidden="true" />
            {playingTarget === 'step' ? '설명 정지' : '설명 듣기'}
          </button>
          <button onClick={() => speak(pack.legend, 'overview')} disabled={!speechSupported} aria-pressed={playingTarget === 'overview'}>
            <Volume2 aria-hidden="true" />
            {playingTarget === 'overview' ? '개요 정지' : '전체 개요 듣기'}
          </button>
          {!speechSupported && <p className="tts-note">이 브라우저는 음성 재생을 지원하지 않아요.</p>}
        </section>
        {/* page.alt는 원래 dot-canvas의 aria-label에만 들어가 스크린리더 사용자만
            접근할 수 있었다. 화면에도 보여서 화면을 보는 교사 등도 촉각 구조를 같이
            파악할 수 있게 한다(기존 데이터를 그대로 노출 — 새 필드 추가 아님). */}
        <section className="detail" aria-labelledby="info-detail-heading">
          <h3 id="info-detail-heading" className="info-panel-heading">
            상세 설명
          </h3>
          <p>{current.alt}</p>
        </section>
        {/* 교사용 지도(P4): packs.ts에는 없는, teacherGuides.ts에서 pack.id+page.id로
            조회한 데이터. 하위 항목(지도 포인트/촉각 탐색 포인트/확인 질문/주의사항)은
            데이터가 있을 때만 렌더링하고, 빈 제목·빈 박스를 만들지 않는다. */}
        <section className="teacher-guide" aria-labelledby="teacher-guide-heading">
          <h3 id="teacher-guide-heading" className="info-panel-heading">
            교사용 지도
          </h3>
          {guide ? (
            <>
              {guide.explain && (
                <div className="teacher-guide-block">
                  <p className="teacher-guide-label">지도 포인트</p>
                  <p>{guide.explain}</p>
                </div>
              )}
              {guide.tactileFocus && guide.tactileFocus.length > 0 && (
                <div className="teacher-guide-block">
                  <p className="teacher-guide-label">촉각 탐색 포인트</p>
                  <ul>
                    {guide.tactileFocus.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
              {guide.checkQuestions && guide.checkQuestions.length > 0 && (
                <div className="teacher-guide-block">
                  <p className="teacher-guide-label">확인 질문</p>
                  <ol className="teacher-guide-questions">
                    {guide.checkQuestions.map((q) => (
                      <li key={q.question}>
                        <p>
                          <span className="qa-label">질문</span>
                          {q.question}
                        </p>
                        <p>
                          <span className="qa-label">관찰 기준</span>
                          {q.observationCriteria}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {guide.caution && guide.caution.length > 0 && (
                <div className="teacher-guide-block">
                  <p className="teacher-guide-label">지도 시 주의사항</p>
                  <ul>
                    {guide.caution.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="teacher-guide-empty">이 단계에는 아직 교사용 안내가 제공되지 않습니다.</p>
          )}
        </section>
        <section className="lesson-context" aria-labelledby="info-objectives-heading">
          <h3 id="info-objectives-heading" className="info-panel-heading">
            수업 목표
          </h3>
          {/* objectives[0]만 보여주던 것을 목록 전체로 수정 — pack.objectives는
              보통 2개 항목을 담고 있는데 두 번째 항목이 화면에 전혀 노출되지 않고 있었다. */}
          <ul>
            {pack.objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
          <small className="source-label">출처</small>
          <p className="source-text">{pack.source}</p>
        </section>
      </div>

      <div id="dotpad-tabpanel" role="tabpanel" aria-labelledby="dotpad-tab" hidden={tab !== 'dotpad'}>
        <h2 id="dotpad-tabpanel-heading" className="sr-only">
          DotPad
        </h2>
        <section className="dotpad">
          <small>현재 단계의 DotPad 출력</small>
          {/* 정직화: 이전에는 label과 무관한 고정 패턴을 그려 실제 점자 변환인 것처럼
              보였다. 정확한 국어 점자 변환기를 검증 없이 새로 만드는 것은 위험해서(잘못된
              점자를 정확한 것처럼 보여주는 게 가짜보다 더 나쁠 수 있음), 대신 실제
              데이터(pack.pages[].braille)를 텍스트로 정직하게 보여준다. */}
          <p className="braille-label">{current.braille}</p>
          <p className="braille-note">
            아직 실제 점자 셀 변환은 연결되지 않았습니다. 위 텍스트가 닷패드 점자 줄에 표시될 내용입니다.
          </p>
        </section>
      </div>
    </aside>
  );
}
