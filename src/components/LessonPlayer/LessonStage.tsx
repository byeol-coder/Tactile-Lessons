import type { RefObject } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { LessonPack } from '../../data';

type Variant = 'intro' | 'complete';

type Props = {
  pack: LessonPack;
  variant: Variant;
  titleRef: RefObject<HTMLHeadingElement | null>;
  onStart: () => void;
  onRestartFromStep0: () => void;
  onBackToOverview: () => void;
};

// 수업 시작 전(intro)과 수업 완료(complete) 두 화면을 하나의 컴포넌트로 묶었다 — 서로 배타적으로만
// 렌더링되고(같은 시점에 둘 다 보이지 않음), 제목에 포커스를 옮기는 로직(titleRef)을 하나로
// 공유할 수 있어 PlayerCard 쪽 포커스 관리가 단순해진다.
//
// 포커스 관리: 제목(h2)에 tabIndex={-1}를 줘서 "탭 이동 순서에는 들어가지 않지만 프로그램적으로는
// 포커스를 받을 수 있게" 한다. 화면에 진입하는 순간(수업 시작 / 완료 / 개요로 돌아가기) PlayerCard가
// 이 제목으로 포커스를 옮기고, 그 뒤 Tab을 누르면 자연스럽게 이 섹션의 다음 요소(버튼 등)로 이동한다 —
// 버튼으로 강제로 포커스를 보내는 대신, 화면이 바뀌었다는 사실 자체를 제목으로 알리는 방식이다.
export function LessonStage({ pack, variant, titleRef, onStart, onRestartFromStep0, onBackToOverview }: Props) {
  if (variant === 'intro') {
    return (
      <section className="lesson-stage" aria-label="수업 시작 전 안내">
        <h2 ref={titleRef} tabIndex={-1} className="stage-title">
          {pack.title}
        </h2>
        <p className="stage-meta">
          {pack.subject} · {pack.grade} · 약 {pack.minutes}분 · 총 {pack.pages.length}단계
        </p>
        <div className="stage-block">
          <small>학습 목표</small>
          <ul>
            {pack.objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </div>
        <div className="stage-block">
          <small>촉각 표기 규칙</small>
          <p>{pack.legend}</p>
        </div>
        <div className="stage-block">
          <small className="source-label">출처</small>
          <p className="source-text">{pack.source}</p>
        </div>
        <button className="stage-cta" onClick={onStart}>
          수업 시작
        </button>
      </section>
    );
  }

  return (
    <section className="lesson-stage" aria-label="수업 완료">
      {/* 장식 아이콘 — 완료 상태를 시각적으로만 보강한다(진도율·점수 등 새 수치 없음). */}
      <CheckCircle2 className="stage-complete-icon" aria-hidden="true" />
      <h2 ref={titleRef} tabIndex={-1} className="stage-title">
        수업을 완료했습니다
      </h2>
      <p className="stage-subtitle">{pack.title}</p>
      <p className="stage-meta">
        {pack.subject} · 총 {pack.pages.length}단계 · {pack.grid.w}×{pack.grid.h}
      </p>
      <div className="stage-actions">
        <button className="stage-cta" onClick={onRestartFromStep0}>
          1단계부터 다시 시작
        </button>
        <button className="outline" onClick={onBackToOverview}>
          수업 개요로 돌아가기
        </button>
      </div>
    </section>
  );
}
