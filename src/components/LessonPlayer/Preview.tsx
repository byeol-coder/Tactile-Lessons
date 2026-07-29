import { useMemo, useState } from 'react';
import { Keyboard, Expand, Minus, Plus, Volume2, VolumeX } from 'lucide-react';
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
export function Preview({ pack, page }: { pack: LessonPack; page: LessonPage }) {
  const [muted, setMuted] = useState(false);
  const [zoom, setZoom] = useState(100);
  const raisedDots = useMemo(() => decodeRaisedDots(page.hex), [page.hex]);

  return (
    <section className="preview" aria-label={`${pack.title} ${page.title} 촉각 미리보기`}>
      <div className="preview-head">
        <strong>
          촉각 학습 미리보기 <span aria-label="정보">ⓘ</span>
        </strong>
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
              <span>⠿</span>
              <button>끌어서 이동</button>
              <button onClick={() => setZoom(100)}>중앙으로</button>
            </div>
            <div className="zoom">
              <button aria-label="축소" onClick={() => setZoom((z) => Math.max(70, z - 10))}>
                <Minus />
              </button>
              <output>{zoom}%</output>
              <button aria-label="확대" onClick={() => setZoom((z) => Math.min(150, z + 10))}>
                <Plus />
              </button>
              <button onClick={() => setZoom(130)}>맞춤</button>
            </div>
          </div>

          <div className="view-controls">
            <button aria-label="키보드 조작">
              <Keyboard />
            </button>
            <button aria-label="미리보기 확대">
              <Expand />
            </button>
            <button
              aria-pressed={muted}
              aria-label={muted ? '음성 켜기' : '음성 끄기'}
              onClick={() => setMuted((m) => !m)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
