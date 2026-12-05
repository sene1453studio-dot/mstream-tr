import { Link } from "react-router-dom";
import {
  FlameIcon,
  SearchIcon,
  TvIcon,
  SparkleIcon,
  GitHubIcon,
} from "../components/Icons";

const About = () => {
  return (
    <div className="static-page">
      <div className="static-container">
        <h1>MStream Hakkında</h1>
        <div className="about-content">
          <section className="about-section">
            <h2>MStream'e Hoş Geldiniz</h2>
            <p>
              MStream; film, dizi ve anime dünyasını kolayca keşfetmeniz için
              tasarlanmış hızlı ve modern bir içerik platformudur.
            </p>
          </section>

          <section className="about-section">
            <h2>Teknolojimiz</h2>
            <p>
              React, Vite ve Cloudflare Pages altyapısıyla oluşturulan proje;
              güncel film ve dizi bilgilerini The Movie Database (TMDB)
              üzerinden Türkçe olarak sunar.
            </p>
          </section>

          <section className="about-section">
            <h2>Öne Çıkan Özellikler</h2>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon"><FlameIcon size={26} fill="currentColor" /></div>
                <h3>Güncel Katalog</h3>
                <p>Popüler yapımları hızlıca keşfedin.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><SearchIcon size={24} /></div>
                <h3>Anında Arama</h3>
                <p>Film ve diziler arasında hızlı arama yapın.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><TvIcon size={24} /></div>
                <h3>Tüm Ekranlara Uyumlu</h3>
                <p>Telefon, tablet ve masaüstünde sorunsuz kullanın.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><SparkleIcon size={24} /></div>
                <h3>Karanlık Sinema Tasarımı</h3>
                <p>Göz yormayan modern arayüz deneyimi.</p>
              </div>
            </div>
          </section>

          <section className="about-section">
            <h2>İçerik Destek</h2>
            <p>
              Yapımcıları ve sanatçıları desteklemek için içerikleri mümkün
              olduğunda resmi ve lisanslı platformlardan izleyin.
            </p>
          </section>

          <section className="about-section contact-section">
            <h2>İletişim</h2>
            <div className="contact-info">
              <p style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                <GitHubIcon size={20} />
                <a href="https://github.com/cd-Crypton/mstream" target="_blank" rel="noopener noreferrer">
                  GitHub deposu
                </a>
              </p>
            </div>
          </section>
        </div>
        <div className="static-links">
          <Link to="/disclaimer" className="static-link">Yasal Bildirim</Link>
          <Link to="/" className="static-link">Ana Sayfaya Dön</Link>
        </div>
      </div>
    </div>
  );
};

export default About;
