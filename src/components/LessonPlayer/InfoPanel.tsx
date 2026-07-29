import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { LessonPack } from '../../data';

type Props = {
  pack: LessonPack;
  step: number;
  onStepChange: (index: number) => void;
};

type Tab = 'info' | 'dotpad';
type Speaking = 'step' | 'overview' | null;

const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

function Braille({ label }: { label: string }) {
  return (
    <div className="braille" aria-label={`${label} 점자 미리보기`}>
      {Array.from({ length: 60 }, (_, i) => (
        <i className={i % 3 === 0 || i % 7 === 0 ? 'on' : ''} key={i} />
      ))}
    </div>
  );
}

// 원본은 '학습 정보' / 'DotPad' 탭 버튼에 onClick이 없어 항상 두 콘텐츠가 동시에
// 렌더링됐다(탭처럼 보이지만 전환되지 않음). 실제 상태를 연결해 탭이 콘텐츠를 바꾸도록 수정.
//
// 음성 버튼 접근성 수정: 원본은 '설명 듣기' / '전체 개요 듣기'에 onClick이 없어
// 눌러도 아무 반응이 없는 죽은 버튼이었다. 외부 TTS API나 새 오디오 자산이 없어서,
// 브라우저 내장 SpeechSynthesis(추가 의존성 없음)로 연결했다. 지원하지 않는
// 브라우저에서는 버튼을 숨기지 않고 disabled + 안내 문구로 상태를 명확히 알린다.
export function InfoPanel({ pack, step, onStepChange }: Props) {
  const [tab, setTab] = useState<Tab>('info');
  const [speaking, setSpeaking] = useState<Speaking>(null);
  const current = pack.pages[step];

  // 수업/단계가 바뀌면 이전 재생을 멈춘다 — 다른 단계 설명이 겹쳐 들리는 것을 방지.
  useEffect(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setSpeaking(null);
  }, [pack.id, step]);

  // 화면을 떠날 때도 재생 중인 음성을 멈춘다.
  useEffect(() => {
    if (!speechSupported) return;
    return () => window.speechSynthesis.cancel();
  }, []);

  const speak = (text: string, which: Exclude<Speaking, null>) => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.onend = () => setSpeaking(null);
    utterance.onerror = () => setSpeaking(null);
    setSpeaking(which);
    window.speechSynthesis.speak(utterance);
  };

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
            <button onClick={() => speak(current.audio, 'step')} disabled={!speechSupported} aria-pressed={speaking === 'step'}>
              <Volume2 aria-hidden="true" />
              {speaking === 'step' ? '설명 재생 중…' : '설명 듣기'}
            </button>
            <button onClick={() => speak(pack.legend, 'overview')} disabled={!speechSupported} aria-pressed={speaking === 'overview'}>
              <Volume2 aria-hidden="true" />
              {speaking === 'overview' ? '개요 재생 중…' : '전체 개요 듣기'}
            </button>
            {!speechSupported && <p className="tts-note">이 브라우저는 음성 재생을 지원하지 않아요.</p>}
          </section>
          <section className="lesson-context">
            <small>수업 목표</small>
            <p>{pack.objectives[0]}</p>
          </section>
        </>
      ) : (
        <section className="dotpad">
          <small>현재 단계의 DotPad 출력</small>
          <Braille label={current.title} />
        </section>
      )}
    </aside>
  );
}
