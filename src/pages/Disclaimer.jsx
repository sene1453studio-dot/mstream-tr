import { Link } from "react-router-dom";
import { WarningIcon } from "../components/Icons";

const Disclaimer = () => {
  return (
    <div className="static-page">
      <div className="static-container">
        <h1>Yasal Bildirim</h1>
        <div className="disclaimer-content">
          <section className="disclaimer-section">
            <h2>İçerik Bildirimi</h2>
            <p>
              <strong>MStream sunucularında video dosyası barındırmaz.</strong>{" "}
              İçerik bilgileri TMDB'den; oynatma kaynakları ise üçüncü taraf
              sağlayıcılardan sunulur.
            </p>
          </section>
          <section className="disclaimer-section">
            <h2>Telif ve Sorumlu</h2>
            <p>
              Tüm marka, poster, başlık ve telif hakları ilgili sahiplerine
              aittir. Üçüncü taraf kaynakların içeriğinden MStream sorumlu
              değildir.
            </p>
          </section>
          <section className="disclaimer-section">
            <h2>Kullanıcı Sorumluluğu</h2>
            <p>
              Kullanıcılar yerel yasaları, yayına erişim haklarını ve lisanslı
              platformların kullanım koşullarını kendileri kontrol etmekle
              yükümlüdür.
            </p>
          </section>
          <section className="disclaimer-section warning-section">
            <div className="warning-banner">
              <h3><WarningIcon size={20} /> Önemli</h3>
              <p>
                İçeriklerin izlenmesi sırasında oluşabilecek sorunlardan
                kullanıcılar ve sağlayıcılar sorumludur. İçerikleri resmi
                platformlardan desteklemeyi tercih edin.
              </p>
            </div>
          </section>
        </div>
        <div className="static-links">
          <Link to="/about" className="static-link">MStream Hakkında</Link>
          <Link to="/" className="static-link">Ana Sayfaya Dön</Link>
        </div>
      </div>
    </div>
  );
};

export default Disclaimer;
