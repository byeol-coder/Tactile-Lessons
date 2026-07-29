import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { LessonPack } from '../../data';
import type { Stage } from './PlayerCard';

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
      <div className="tabs">
        <button className={tab === 'info' ? 'active' : undefined} onClick={() => setTab('info')}>
          학습 정보
        </button>
        <button className={tab === 'dotpad' ? 'active' : undefined} onClick={() => setTab('dotpad')}>
          DotPad
        </button>
      </div>

      {tab === 'info' ? (
        <>
          <section className="steps">
            <small>단계</small>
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
          <section className="audio">
            <small>음성 안내</small>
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
          <section className="detail">
            <small>상세 설명</small>
            <p>{current.alt}</p>
          </section>
          <section className="lesson-context">
            <small>수업 목표</small>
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
          {/* 확인 질문/지도 포인트: packs.ts 데이터에는 이 항목에 대응하는 필드가 없다.
              없는 데이터를 임의로 만들어내는 대신, 아직 준비되지 않았다는 사실을 사용자에게
              정직하게 안내한다(개발자용 문구 "추가 데이터 필요" 대신 사용자용 문구로 표현). */}
          <section className="check-in">
            <small>확인 질문</small>
            <p className="check-in-note">이 수업에는 아직 확인 질문이 제공되지 않습니다.</p>
          </section>
        </>
      ) : (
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
      )}
    </aside>
  );
}
