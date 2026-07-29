import { footerGroups } from '../data';

// 접근성 수정: 원래 각 링크는 href 없는 <a>였다. 이 저장소 안에는 각 메뉴가 이동할 실제
// 경로가 없어(SiteHeader와 동일한 사유) 임의 URL을 만드는 대신 button + aria-disabled로
// 바꿔, 키보드로는 도달 가능하되 "아직 연결되지 않음"이 스크린리더에도 분명히 전달되게 했다.
export function SiteFooter() {
  return (
    <footer>
      <strong>
        <span>TW</span> TactileWorlds
      </strong>
      <div className="footer-links">
        {footerGroups.map((group) => (
          <section key={group[0]}>
            <b>{group[0]}</b>
            {group.slice(1).map((link) => (
              <button
                key={link}
                type="button"
                aria-disabled="true"
                title="연결 준비 중"
                onClick={(event) => event.preventDefault()}
              >
                {link}
                <span className="sr-only"> (연결 준비 중)</span>
              </button>
            ))}
          </section>
        ))}
      </div>
      <div className="legal">
        <span className="legal-copyright">© Dot Inc. · Tactile Worlds</span>
        <span className="legal-links">이용약관　 개인정보 처리방침　 Made for tactile literacy</span>
      </div>
    </footer>
  );
}
