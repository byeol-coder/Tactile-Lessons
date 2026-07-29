import { useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Keyboard, Expand, Minus, Plus, Volume2, VolumeX, X, Info, GripVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LessonPack, LessonPage } from '../../data';

const DOT_COLUMNS = 60;
const DOT_ROWS = 40;
const DOT_COUNT = DOT_COLUMNS * DOT_ROWS;

function decodeRaisedDots(hex: string) {
  const raised = new Set<number>();
  let byteIndex = 0;
  for (let blockY = 0; blockY < DOT_ROWS / 4; blockY += 1) {
    for (let blockX = 0; blockX < DOT_COLUMNS / 2; blockX += 1) {
      const value = Number.parseInt(hex.slice(byteIndex * 2, byteIndex * 2 + 2), 16) || 0;
      byteIndex += 1;
      for (let localX = 0; localX < 2; localX += 1) {
        for (let localY = 0; localY < 4; localY += 1) {
          if (value & (1 << (localX * 4 + localY))) {
            raised.add((blockY * 4 + localY) * DOT_COLUMNS + blockX * 2 + localX);
          }
        }
      }
    }
  }
  return raised;
}

type Props = {
  pack: LessonPack;
  page: LessonPage;
  step: number;
  totalSteps: number;
  isLastStep: boolean;
  onPrev: () => void;
  onNext: () => void;
  onComplete: () => void;
  titleRef: RefObject<HTMLHeadingElement | null>;
};

/**
 * 원본에서는 확대/음소거/키보드 버튼 묶음이 `.preview-actions{margin-top:-34px}`라는
 * 네거티브 마진으로 캔버스 위에 "겹쳐 올리기"를 시도했다. 하지만 버튼 3개가 세로로 쌓인
 * 높이(약 106px)가 34px 보정보다 훨씬 커서, 실제로는 어두운 캔버스 경계를 벗어나
 * 밝은 배경 위로 아이콘이 흘러내리는 현상이 발생했다 (실 사이트에서 스크린샷으로 확인됨).
 *
 * 고정: `.dot-canvas`를 position:relative + overflow:hidden 컨테이너로 두고,
 * 컨트롤 바를 position:absolute 오버레이로 캔버스 "안"에 고정한다.
 * 이렇게 하면 버튼 묶음의 높이와 무관하게 항상 캔버스 내부에 머무른다.
 */
export function Preview({ pack, page, step, totalSteps, isLastStep, onPrev, onNext, onComplete, titleRef }: Props) {
  const [muted, setMuted] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [expanded, setExpanded] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const keysButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const raisedDots = useMemo(() => decodeRaisedDots(page.hex), [page.hex]);
  const isFirstStep = step === 0;

  const closeKeys = () => {
    setShowKeys(false);
    keysButtonRef.current?.focus();
  };

  // 키보드 안내 dialog: 열리면 닫기 버튼으로 포커스 이동, Escape로 닫기,
  // 닫히면 열었던 버튼으로 포커스를 되돌린다.
  useEffect(() => {
    if (!showKeys) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeKeys();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showKeys]);

  return (
    <section className={expanded ? 'preview expanded' : 'preview'} aria-label={`${pack.title} ${page.title} 촉각 미리보기`}>
      <div className="preview-head">
        {/* P5: heading 레벨 스킵 해소 — progress 화면(이 컴포넌트)에는 이전까지 h2가 전혀
            없어 h1(페이지 제목) 다음이 InfoPanel의 h3로 바로 건너뛰었다. 텍스트·ref·
            tabIndex·포커스 로직은 그대로 두고 태그만 실제 heading으로 바꾼다. */}
        <h2 ref={titleRef} tabIndex={-1}>
          {/* 아이콘 통일: 유니코드 "ⓘ" 대신 lucide Info 아이콘 사용 */}
          촉각 학습 미리보기 <span role="img" aria-label="정보"><Info aria-hidden="true" /></span>
        </h2>
        <span className="status-dot">● {page.title} · {page.dots}개 핀</span>
      </div>

      <div className="dot-canvas" style={{ '--zoom': `${zoom / 100}` } as React.CSSProperties}>
        <div className="dot-grid">
          {Array.from({ length: DOT_COUNT }, (_, i) => (
            <i key={i} className={raisedDots.has(i) ? 'raised' : ''} />
          ))}
        </div>

        <div className="preview-actions">
          <div className="preview-actions-left">
            <div className="control-bar">
              {/* 아이콘 통일: 유니코드 점자 패턴 "⠿" 대신 lucide GripVertical(드래그 핸들) 사용 */}
              <GripVertical aria-hidden="true" />
              <button>끌어서 이동</button>
              <button onClick={() => setZoom(100)}>중앙으로</button>
            </div>
            <div className="zoom">
              <button aria-label="축소" onClick={() => setZoom((z) => Math.max(70, z - 10))}>
                <Minus aria-hidden="true" />
              </button>
              <output>{zoom}%</output>
              <button aria-label="확대" onClick={() => setZoom((z) => Math.min(150, z + 10))}>
                <Plus aria-hidden="true" />
              </button>
              <button onClick={() => setZoom(130)}>맞춤</button>
            </div>
          </div>

          <div className="view-controls">
            <button
              ref={keysButtonRef}
              aria-label="키보드 조작 안내 열기"
              aria-haspopup="dialog"
              onClick={() => setShowKeys(true)}
            >
              <span className="control-chip">
                <Keyboard aria-hidden="true" />
              </span>
            </button>
            <button
              aria-pressed={expanded}
              aria-label={expanded ? '미리보기 원래 크기로' : '미리보기 확대'}
              onClick={() => setExpanded((e) => !e)}
            >
              <span className="control-chip">
                <Expand aria-hidden="true" />
              </span>
            </button>
            <button
              aria-pressed={muted}
              aria-label={muted ? '음성 켜기' : '음성 끄기'}
              onClick={() => setMuted((m) => !m)}
            >
              <span className="control-chip">
                {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 단계 이동: 마지막 단계에서는 "다음 단계" 버튼을 비활성화하지 않고 "수업 완료"로
          문구·동작을 바꾼다 — 존재하지 않는 단계로 잠시 넘어갔다가 완료 처리되는 중간 상태를
          만들지 않기 위해서다. "이전 단계"는 첫 단계에서 실제로 이동할 곳이 없으므로
          네이티브 disabled로 상태를 명확히 전달한다(시각+스크린리더 동시 전달). */}
      <div className="step-nav">
        <button className="step-nav-prev" onClick={onPrev} disabled={isFirstStep}>
          <ChevronLeft aria-hidden="true" />
          이전 단계
        </button>
        <span className="step-nav-count">{step + 1}/{totalSteps}단계</span>
        <button
          className={isLastStep ? 'step-nav-next step-nav-finish' : 'step-nav-next'}
          onClick={isLastStep ? onComplete : onNext}
        >
          {isLastStep ? '수업 완료' : '다음 단계'}
          {!isLastStep && <ChevronRight aria-hidden="true" />}
        </button>
      </div>

      {showKeys && (
        <div className="keys-dialog-backdrop" onClick={closeKeys}>
          <div
            className="keys-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="keys-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="keys-dialog-head">
              <h2 id="keys-dialog-title">이 수업의 조작 안내</h2>
              <button ref={closeButtonRef} aria-label="닫기" onClick={closeKeys}>
                <X aria-hidden="true" />
              </button>
            </div>
            <p>닷패드가 연결되어 있을 때 사용할 수 있는 조작입니다.</p>
            <dl>
              {pack.keys.map(({ k, d }) => (
                <div className="keys-row" key={k}>
                  <dt>{k}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </section>
  );
}
