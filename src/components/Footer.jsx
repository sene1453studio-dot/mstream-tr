
import { Link } from "react-router-dom";
import { ExternalLinkIcon } from "./Icons";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Brand Column */}
          <div className="footer-col footer-col-brand">
            <Link
              to="/"
              className="footer-brand-title"
              aria-label="MStream Home"
            >
              <span className="brand-accent">M</span>STREAM
            </Link>

            <p className="footer-brand-desc">
              Trend filmler, diziler ve animeleri tek bir yerde keşfetmeniz için hızlı bir sinema platformu.
            </p>

            <div className="footer-status-pill">
              <span className="status-dot"></span>
              <span>Hızlı Sinema Deneyimi</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="footer-col">
            <h4 className="footer-heading">Gezinme</h4>
            <ul className="footer-nav-list">
              <li>
                <Link to="/">Ana Sayfa</Link>
              </li>
              <li>
                <Link to="/movies">Filmler</Link>
              </li>
              <li>
                <Link to="/tv-shows">Diziler</Link>
              </li>
              <li>
                <Link to="/popular">Popüler</Link>
              </li>
              <li>
                <Link to="/library">Kütüphanem</Link>
              </li>
            </ul>
          </div>

          {/* Platform / Legal Column */}
          <div className="footer-col">
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-nav-list">
              <li>
                <Link to="/about">MStream Hakkında</Link>
              </li>
              <li>
                <Link to="/disclaimer">Yasal Bildirim</Link>
              </li>
              <li>
                <a
                  href="https://github.com/cd-Crypton/mstream"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-external-link"
                  title="MStream Open Source Repository on GitHub"
                >
                  GitHub Source <ExternalLinkIcon size={12} />
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Footer Bottom Strip */}
        <div className="footer-bottom">
          <p className="footer-copy">
            &copy; {currentYear} MSTREAM. Sinema tutkunları için hazırlandı.
          </p>

          <div className="footer-bottom-links">
            <Link to="/about">Hakkında</Link>
            <span className="footer-dot">•</span>

            <Link to="/disclaimer">Yasal Bildirim</Link>
            <span className="footer-dot">•</span>

            <a
              href="https://aidrama.mstream.site/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-backlink-highlight"
              title="AI Drama - Stream Unlimited AI Drama and Reels"
            >
              AI Drama
            </a>

            <span className="footer-dot">•</span>

            <a
              href="https://panelrift.eu.cc/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-backlink-highlight"
              title="PanelRift - Read Free Manhwa & Webtoons Online"
            >
              PanelRift Manhwa
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
