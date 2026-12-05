import { useCallback, useEffect, useState, memo } from "react";
import { useTMDB } from "../hooks/useTMDB";
import { useLibrary } from "../context/LibraryContext";
import {
  CloseIcon,
  PlayIcon,
  StarIcon,
  BookmarkIcon,
  BookmarkCheckIcon,
} from "./Icons";

const Modal = memo(({ item, onClose }) => {
  const { POSTER_URL, fetchDetails } = useTMDB();
  const { isInLibrary, toggleLibrary } = useLibrary();
  const [localizedItem, setLocalizedItem] = useState(null);

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const targetType =
    item?.type || item?.media_type || (item?.first_air_date ? "tv" : "movie");

  useEffect(() => {
    if (!item?.id || !targetType) return;

    let isCurrent = true;
    fetchDetails(targetType, item.id)
      .then((details) => {
        if (isCurrent) {
          setLocalizedItem({
            ...item,
            ...details,
            genres: item.genres,
            cast: item.cast,
            type: targetType,
          });
        }
      })
      .catch((error) => {
        console.error("Failed to load localized title details:", error);
      });

    return () => {
      isCurrent = false;
    };
  }, [fetchDetails, item, targetType]);

  const inLib = item ? isInLibrary(item.id, targetType) : false;

  const playButtonClick = useCallback(() => {
    window.location.href = `/watch?type=${targetType}&id=${item.id}`;
  }, [item, targetType]);

  if (!item) return null;

  const displayItem =
    localizedItem?.id === item.id ? localizedItem : item;
  const title = displayItem.title || displayItem.name;
  const rating = displayItem.vote_average
    ? displayItem.vote_average.toFixed(1)
    : null;
  const genres = Array.isArray(displayItem.genres) ? displayItem.genres : [];

  return (
    <div
      className="modal-overlay"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal-content">
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Pencereyi kapat"
        >
          <CloseIcon size={20} />
        </button>

        <div className="modal-body">
          {displayItem.poster_path ? (
            <img
              src={`${POSTER_URL}${displayItem.poster_path}`}
              alt={title}
              className="modal-poster"
              loading="lazy"
            />
          ) : (
            <div className="modal-poster poster-placeholder">
              <span>{title}</span>
            </div>
          )}

          <div className="modal-details">
            <h2 id="modal-title" className="modal-title">
              {title}
            </h2>

            <div className="modal-meta">
              {rating && (
                <div className="rating-badge">
                  <StarIcon size={15} fill="currentColor" />
                  <span>{rating} / 10</span>
                </div>
              )}
              {displayItem.release_date && (
                <span className="genre-tag">
                  {displayItem.release_date.substring(0, 4)}
                </span>
              )}
              {displayItem.first_air_date && (
                <span className="genre-tag">
                  {displayItem.first_air_date.substring(0, 4)}
                </span>
              )}
            </div>

            {genres.length > 0 && (
              <div className="genre-tags">
                {genres.map((genre) => (
                  <span key={genre} className="genre-tag">
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <p className="modal-description">
              {displayItem.overview || "Bu yapım için özet bulunamadı."}
            </p>

            <div className="modal-extra-info">
              {displayItem.cast && displayItem.cast !== "N/A" && (
                <div className="info-row">
                  <strong>Oyuncular:</strong>
                  <span>{displayItem.cast}</span>
                </div>
              )}
              <div className="info-row">
                <strong>Tür:</strong>
                <span>
                  {displayItem.type === "tv" || displayItem.media_type === "tv" ? "Dizi" : "Film"}
                </span>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                onClick={playButtonClick}
                className="watch-btn primary"
              >
                <PlayIcon size={18} />
                Şimdi İzle
              </button>
              <button
                type="button"
                onClick={() => toggleLibrary(displayItem)}
                className={`watch-btn ${inLib ? "primary" : "secondary"}`}
                style={{
                  background: inLib
                    ? "var(--brand-primary)"
                    : "rgba(255, 255, 255, 0.08)",
                  border: inLib
                    ? "1px solid var(--brand-hover)"
                    : "1px solid var(--border-default)",
                  color: "#ffffff",
                }}
              >
                {inLib ? (
                  <>
                    <BookmarkCheckIcon size={18} />
                    Kütüphanede
                  </>
                ) : (
                  <>
                    <BookmarkIcon size={18} />
                    Kütüphaneye Ekle
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

Modal.displayName = "Modal";
export default Modal;
