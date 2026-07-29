import { TactileWorldLogo } from './TactileWorldLogo';
import { TACTILE_WORLD_HOME_URL, TACTILE_WORLD_SERVICES } from './tactileWorldServices';
import './shared-shell.css';

/**
 * tactile-world-shared-ui.zip의 TactileWorldFooter를 그대로 옮기지 않고, 이번
 * P6-1에서 실제로 검증 가능한 정보만 담아 새로 작성했다. ZIP에는 있었지만
 * 이번에는 뺀 것: 이용약관·개인정보처리방침·문의 이메일(URL 미검증), 회사
 * 주소·사업자 정보(ZIP에도 없어 임의로 만들 수 없음), SNS 링크, 언어 선택.
 *
 * 서비스 링크는 Header와 완전히 같은 데이터(TACTILE_WORLD_SERVICES)를 써서
 * 라벨·URL이 두 곳에서 어긋나지 않는다. "Made for tactile literacy"와
 * "Dot Inc. · Tactile Worlds" 표기는 기존 SiteFooter.tsx에 이미 있던 문구를
 * 그대로 옮겼고, 연도만 new Date().getFullYear()로 자동 계산해 앞에 붙였다
 * (기존에는 연도 표기 자체가 없었다).
 */
export function TactileWorldFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="tw-shell-footer">
      <div className="tw-shell-footer-identity">
        <a href={TACTILE_WORLD_HOME_URL} aria-label="Tactile Worlds 홈">
          <TactileWorldLogo className="tw-shell-footer-logo" />
        </a>
      </div>
      <p className="tw-shell-footer-tagline">Made for tactile literacy</p>

      <nav className="tw-shell-footer-nav" aria-label="서비스 링크">
        {TACTILE_WORLD_SERVICES.map((service) => (
          <a key={service.id} href={service.href} aria-current={service.current ? 'page' : undefined}>
            {service.label}
          </a>
        ))}
      </nav>

      <div className="tw-shell-footer-legal">
        © {year} Dot Inc. · Tactile Worlds
      </div>
    </footer>
  );
}
