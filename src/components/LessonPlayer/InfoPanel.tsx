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
          {/* page.alt는 원래 dot-canvas의 aria-label에만 들어가 스크린리더 사용자만
              접근할 수 있었다. 화면에도 보여서 화면을 보는 교사 등도 촉각 구조를 같이
              파악할 수 있게 한다(기존 데이터를 그대로 노출 — 새 필드 추가 아님). */}
          <section className="detail">
            <small>상세 설명</small>
            <p>{current.alt}</p>
          </section>
          <section className="lesson-context">
            <small>수업 목표</small>
            <p>{pack.objectives[0]}</p>
            <small className="source-label">출처</small>
            <p className="source-text">{pack.source}</p>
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
