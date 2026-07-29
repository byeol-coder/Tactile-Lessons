import { useEffect, useId, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { TactileWorldLogo } from './TactileWorldLogo';
import { TACTILE_WORLD_HOME_URL, TACTILE_WORLD_LOGIN_URL, TACTILE_WORLD_SERVICES } from './tactileWorldServices';
import './shared-shell.css';

// src/styles.css가 이미 쓰는 반응형 기준(.player-grid 2열→1열 전환 등)과 같은 값이다.
// ZIP 원본의 820px 기준을 쓰지 않고 이 프로젝트의 기존 브레이크포인트에 맞췄다.
const MOBILE_NAV_QUERY = '(max-width: 1100px)';

/**
 * tactile-world-shared-ui.zip의 TactileWorldHeader를 그대로 옮기지 않고, 시각 구조와
 * 내비게이션 구성만 참고해 이 프로젝트 규칙(strict TypeScript, Wanted Sans 상속,
 * 접근성 강조색 #c43d00, Lucide 아이콘, 1100px/760px 반응형)에 맞춰 새로 작성했다.
 * window.TWBrand 전역 객체, dangerouslySetInnerHTML, Google Fonts, #ff4f00 단독
 * 사용(흰 텍스트 조합)은 전부 배제했다.
 *
 * 반응형 상태는 CSS만으로 판단하지 않고 window.matchMedia로 React 쪽에서 직접
 * 구분한다(isMobile). 데스크톱 폭에서는 nav 컨테이너에 hidden 속성 자체를 아예
 * 붙이지 않으므로, hidden의 의미를 CSS 우선순위로 무효화하는 구조(예: [hidden]에
 * display:flex !important)가 필요 없다 — 렌더링·접근성 트리의 숨김 상태가 항상
 * React 상태 하나로 결정된다.
 *
 * 모바일 메뉴는 dialog가 아니라 "비모달 disclosure"다: 포커스 트랩·body scroll
 * lock·inert를 쓰지 않는다. 열려도 포커스는 메뉴 버튼에 그대로 두고(강제 이동
 * 없음), Escape로 닫을 때만 메뉴 버튼으로 포커스를 되돌린다. 바깥 클릭으로
 * 닫힐 때는 메뉴만 닫고 포커스는 옮기지 않는다(사용자가 이미 클릭한 곳의
 * 포커스를 빼앗지 않기 위해서다).
 */
export function TactileWorldHeader() {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_NAV_QUERY).matches);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // 뷰포트가 모바일 기준을 넘나들 때마다 isMobile을 갱신한다.
  useEffect(() => {
    const mql = window.matchMedia(MOBILE_NAV_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  // 데스크톱으로 넘어가면 모바일 전용 open 상태를 정리한다 — 이 값은 데스크톱에서는
  // 아무 시각 효과가 없지만(항상 펼쳐진 상태), 남겨두면 창을 다시 좁혔을 때
  // 사용자가 열지 않았는데도 메뉴가 열린 채로 나타날 수 있다.
  useEffect(() => {
    if (!isMobile) setOpen(false);
  }, [isMobile]);

  // 모바일에서 열려 있는 동안만(isMobile && open) Escape·바깥 클릭을 감시한다.
  // - Escape: 닫고 메뉴 버튼으로 포커스를 되돌린다(키보드로 연 메뉴이므로
  //   키보드로 닫을 때는 포커스가 어디로 갔는지 계속 알 수 있어야 한다).
  // - 바깥 클릭: 메뉴만 닫는다. 포커스는 강제로 옮기지 않는다 — 사용자가 이미
  //   다른 곳을 클릭한 것이므로, 그 클릭이 만든 포커스 위치를 되돌려 뺏지 않는다.
  // - 링크 선택(closeMenu): 메뉴 상태만 닫고, 같은 창 이동은 그대로 진행한다.
  useEffect(() => {
    if (!isMobile || !open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menuButtonRef.current?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isMobile, open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="tw-shell-header">
      <div className="tw-shell-header-inner" ref={containerRef}>
        <a className="tw-shell-brand" href={TACTILE_WORLD_HOME_URL} aria-label="Tactile Worlds 홈">
          <TactileWorldLogo className="tw-shell-logo" />
        </a>

        {/* 데스크톱(isMobile === false)에서는 hidden을 아예 붙이지 않아 항상 펼쳐진
            상태로 렌더링된다. 모바일에서만 open 상태로 hidden 여부가 갈린다. */}
        <div className="tw-shell-nav-wrap" id={panelId} hidden={isMobile && !open}>
          <nav className="tw-shell-nav" aria-label="주요 서비스">
            {TACTILE_WORLD_SERVICES.map((service) => (
              <a
                key={service.id}
                href={service.href}
                aria-current={service.current ? 'page' : undefined}
                onClick={closeMenu}
              >
                {service.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="tw-shell-actions">
          <a className="tw-shell-login" href={TACTILE_WORLD_LOGIN_URL}>
            로그인
          </a>
          {/* 모바일에서만 렌더링한다 — 데스크톱에는 토글 개념 자체가 없으므로
              CSS로 숨기는 대신 DOM에서 아예 뺀다. */}
          {isMobile && (
            <button
              ref={menuButtonRef}
              type="button"
              className="tw-shell-menu-button"
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? '주요 서비스 메뉴 닫기' : '주요 서비스 메뉴 열기'}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
