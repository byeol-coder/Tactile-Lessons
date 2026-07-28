import { footerGroups } from '../data';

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
              <a key={link}>{link}</a>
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
