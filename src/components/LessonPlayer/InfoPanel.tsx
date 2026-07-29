import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { LessonPack } from '../../data';

type Props = {
  pack: LessonPack;
  step: number;
  onStepChange: (index: number) => void;
};

type Tab = 'info' | 'dotpad';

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
export function InfoPanel({ pack, step, onStepChange }: Props) {
  const [tab, setTab] = useState<Tab>('info');
  const current = pack.pages[step];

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
            <button>
              <Volume2 />
              설명 듣기
            </button>
            <button>
              <Volume2 />
              전체 개요 듣기
            </button>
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
