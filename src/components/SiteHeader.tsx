import type { LucideIcon } from 'lucide-react';
import { BookOpen, Gamepad2, GraduationCap, Library, Map, Globe, Bell, User } from 'lucide-react';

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
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <strong className="wordmark">
          <span>TW</span> TactileWorlds
        </strong>
        <nav aria-label="주요 메뉴">
          {navItems.map(({ label, icon: Icon, active }) => (
            <a key={label} className={active ? 'active' : undefined}>
              <Icon />
              {label}
            </a>
          ))}
        </nav>
        <div className="account">
          <button aria-label="언어 선택">
            <Globe />
          </button>
          <button className="pro">✦ Pro</button>
          <button aria-label="알림">
            <Bell />
          </button>
          <button className="avatar" aria-label="내 계정">
            <User />
          </button>
        </div>
      </div>
    </header>
  );
}
