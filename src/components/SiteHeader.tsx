import type { LucideIcon } from 'lucide-react';
import { BookOpen, Gamepad2, GraduationCap, Library, Map, Globe, Bell, User, Sparkles } from 'lucide-react';

type NavItem = { label: string; icon: LucideIcon; active?: boolean };

const navItems: NavItem[] = [
  { label: 'Tactile Image Bank', icon: Library },
  { label: 'Dot Games', icon: Gamepad2 },
  { label: 'Dot Library', icon: BookOpen },
  { label: 'Dot Maps', icon: Map },
  { label: 'Tactile Lessons', icon: GraduationCap, active: true },
];

// 이전에는 언어/알림/아바타 버튼이 유니코드 글리프(◎ ♧ ●)를 사용해 나머지 UI의 lucide 아이콘과
// 굵기·정렬이 어긋나 보였다. 동일한 아이콘 세트로 통일해 시각적 일관성을 맞춘다.
//
// 접근성 수정: 원래 각 메뉴는 href 없는 <a>였다. href가 없는 <a>는 링크 role도, 키보드 포커스도
// 얻지 못해 Tab으로도 스크린리더로도 도달할 수 없었다. 이 저장소 안에는 Tactile Image Bank·
// Dot Games·Dot Library·Dot Maps로 이동할 실제 경로가 없어(설정·라우팅 어디에도 확인 가능한
// URL이 없음) 임의로 경로를 만드는 대신, 키보드로는 도달 가능하되 "아직 연결되지 않음"이
// 분명히 전달되는 button + aria-disabled로 바꿨다. 현재 페이지(Tactile Lessons)는
// aria-current="page"로 표시한다.
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <strong className="wordmark">
          <span>TW</span> TactileWorlds
        </strong>
        <nav aria-label="주요 메뉴">
          {navItems.map(({ label, icon: Icon, active }) => (
            <button
              key={label}
              type="button"
              className={active ? 'active' : undefined}
              aria-current={active ? 'page' : undefined}
              aria-disabled={active ? undefined : true}
              title={active ? undefined : '연결 준비 중'}
              onClick={active ? undefined : (event) => event.preventDefault()}
            >
              <Icon aria-hidden="true" />
              {label}
              {!active && <span className="sr-only"> (연결 준비 중)</span>}
            </button>
          ))}
        </nav>
        <div className="account">
          <button aria-label="언어 선택">
            <Globe aria-hidden="true" />
          </button>
          {/* 아이콘 통일: 유니코드 "✦" 대신 나머지 UI와 같은 lucide 아이콘 세트로 교체 */}
          <button className="pro">
            <Sparkles aria-hidden="true" />
            Pro
          </button>
          <button aria-label="알림">
            <Bell aria-hidden="true" />
          </button>
          <button className="avatar" aria-label="내 계정">
            {/* 터치 타깃 수정: 바깥 button은 44x44 히트 영역, 안쪽 span이 실제
                눈에 보이는 38px 원 — 아이콘 크기와 클릭 영역을 분리했다. */}
            <span className="avatar-dot">
              <User aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
