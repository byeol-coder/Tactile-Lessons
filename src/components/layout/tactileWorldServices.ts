/**
 * Tactile Worlds 플랫폼 공용 내비게이션 데이터 — Header와 Footer가 같은 배열을
 * 공유해서, 두 곳에 메뉴를 각각 따로 선언하며 라벨·URL이 어긋나는 일을 막는다.
 *
 * URL은 tactile-world-shared-ui.zip(Header.jsx)의 TW_SERVICES 상수에 실제로 있는
 * 값만 그대로 옮겼다. ZIP에 없는 경로를 추측해서 만들지 않았다 — 특히 "라이브러리"는
 * ZIP 원본이 `/#/library`가 아니라 `/#/dotlibrary`이므로 그 값을 그대로 썼다.
 *
 * "촉각 수업"(lessons)은 지금 이 앱 자기 자신이므로 tactileworlds.com 하드코딩 URL이
 * 아니라 현재 배포 base 경로(import.meta.env.BASE_URL)를 가리킨다 — 실제로 존재하지
 * 않는 외부 경로를 새로 만들지 않으면서도 "죽은 링크"가 되지 않게 하는 안전한 방식이다.
 */
export type TactileWorldServiceId = 'browse' | 'studio' | 'library' | 'games' | 'lessons';

export type TactileWorldService = {
  id: TactileWorldServiceId;
  label: string;
  href: string;
  /** 현재 페이지(Tactile Lessons)에만 true — aria-current="page"에 사용 */
  current?: boolean;
};

export const TACTILE_WORLD_HOME_URL = 'https://tactileworlds.com/';
export const TACTILE_WORLD_LOGIN_URL = 'https://tactileworlds.com/#/login';

export const TACTILE_WORLD_SERVICES: TactileWorldService[] = [
  { id: 'browse', label: '둘러보기', href: 'https://tactileworlds.com/#/browse' },
  { id: 'studio', label: '스튜디오', href: 'https://tactileworlds.com/#/studio' },
  { id: 'library', label: '라이브러리', href: 'https://tactileworlds.com/#/dotlibrary' },
  { id: 'games', label: '게임', href: 'https://tactileworlds.com/#/games' },
  { id: 'lessons', label: '촉각 수업', href: import.meta.env.BASE_URL, current: true },
];
