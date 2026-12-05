import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";
import MovieCard from "../components/MovieCard";
import Modal from "../components/Modal";
import {
  BookmarkIcon,
  SearchIcon,
  CloseIcon,
  TrashIcon,
  FilmIcon,
  TvIcon,
} from "../components/Icons";
import "./Library.css";

const Library = () => {
  const { library, clearLibrary } = useLibrary();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  // Filter library by media type
  const filteredByType = useMemo(() => {
    if (activeTab === "movie") {
      return library.filter(
        (item) =>
          item.media_type === "movie" ||
          item.type === "movie" ||
          (!item.first_air_date && item.release_date),
      );
    }
    if (activeTab === "tv") {
      return library.filter(
        (item) =>
          item.media_type === "tv" ||
          item.type === "tv" ||
          Boolean(item.first_air_date),
      );
    }
    return library;
  }, [library, activeTab]);

  // Filter by search query
  const displayedItems = useMemo(() => {
    if (!searchQuery.trim()) return filteredByType;
    const query = searchQuery.toLowerCase().trim();
    return filteredByType.filter((item) => {
      const title = (item.title || item.name || "").toLowerCase();
      const overview = (item.overview || "").toLowerCase();
      return title.includes(query) || overview.includes(query);
    });
  }, [filteredByType, searchQuery]);

  const moviesCount = useMemo(
    () =>
      library.filter(
        (item) =>
          item.media_type === "movie" ||
          item.type === "movie" ||
          (!item.first_air_date && item.release_date),
      ).length,
    [library],
  );

  const tvCount = useMemo(
    () =>
      library.filter(
        (item) =>
          item.media_type === "tv" ||
          item.type === "tv" ||
          Boolean(item.first_air_date),
      ).length,
    [library],
  );

  const handleItemClick = (item) => {
    setSelectedItem(item);
  };

  const handleCloseModal = () => {
    setSelectedItem(null);
  };

  const handleClearAll = () => {
    if (
      window.confirm(
        "Kütüphanenizdeki tüm kayıtlı yapımlar silinsin mi?",
      )
    ) {
      clearLibrary();
    }
  };

  return (
    <div className="library-page">
      <div className="page-header catalog-header">
        <h1>Kütüphanem</h1>
        <p>
          Kaydettiğiniz film, dizi ve animeler. Hesap gerektirmeden tarayıcınızda saklanır.
        </p>

        {/* Centered Tab Filter Pill */}
        <div className="library-tabs-container">
          <div
            className="library-tabs"
            role="tablist"
            aria-label="Kütüphane içeriklerini filtrele"
          >
            <button
              type="button"
              className={`library-tab ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
              role="tab"
              aria-selected={activeTab === "all"}
            >
              Tümü ({library.length})
            </button>
            <button
              type="button"
              className={`library-tab ${activeTab === "movie" ? "active" : ""}`}
              onClick={() => setActiveTab("movie")}
              role="tab"
              aria-selected={activeTab === "movie"}
            >
              <FilmIcon size={16} />
              Filmler ({moviesCount})
            </button>
            <button
              type="button"
              className={`library-tab ${activeTab === "tv" ? "active" : ""}`}
              onClick={() => setActiveTab("tv")}
              role="tab"
              aria-selected={activeTab === "tv"}
            >
              <TvIcon size={16} />
              Diziler ({tvCount})
            </button>
          </div>
        </div>

        {/* Centered Action Controls (Search & Clear) */}
        {library.length > 0 && (
          <div className="library-actions-bar">
            <div className="library-search-box">
              <SearchIcon size={16} className="library-search-icon" />
              <input
                type="text"
                placeholder="Kayıtlı yapımlarda ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="library-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="library-search-clear"
                  aria-label="Filtreyi temizle"
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="library-clear-btn"
              onClick={handleClearAll}
              title="Kütüphaneyi tamamen temizle"
            >
              <TrashIcon size={16} />
              Tümünü Temizle
            </button>
          </div>
        )}
      </div>

      <div className="library-content">
        {library.length === 0 ? (
          <div className="library-empty-state">
            <div className="empty-icon-wrap">
              <BookmarkIcon size={44} />
            </div>
            <h2>Kütüphaneniz Boş</h2>
            <p>
              Bir film veya dizi kartındaki yer imi simgesine dokunarak yapımı izleme listesine ekleyin.
            </p>
            <Link to="/" className="btn btn-primary explore-btn">
              Popüler Yapımları Keşfet
            </Link>
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="library-empty-search">
            <p>"{searchQuery}" ile eşleşen kayıtlı yapım bulunamadı</p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="btn btn-secondary"
            >
              Filtreyi Temizle
            </button>
          </div>
        ) : (
          <div className="grid-container">
            {displayedItems.map((item) => (
              <MovieCard
                key={`${item.id}-${item.media_type || "item"}`}
                item={item}
                onClick={() => handleItemClick(item)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedItem && <Modal item={selectedItem} onClose={handleCloseModal} />}
    </div>
  );
};

export default Library;
