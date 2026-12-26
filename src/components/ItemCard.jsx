import React from 'react';
import { CATEGORIES } from '../data/initialDeals';
import { calculateDistance } from '../utils/distance';
import {
  ThumbsUp, ThumbsDown, Bookmark, Star, MapPin, Navigation
} from 'lucide-react';

export default function ItemCard({
  deal,
  onSelectDeal,
  onFocusDeal,
  isSelected,
  isSaved,
  onToggleSave,
  onUpvote,
  onDownvote,
  userVote,
  currentCenter
}) {
  const categoryObj = CATEGORIES.find(c => c.id === deal.category) || CATEGORIES[0];
  const discountPercent = deal.regularPrice > deal.price
    ? Math.round(((deal.regularPrice - deal.price) / deal.regularPrice) * 100)
    : 0;

  const avgRating = deal.reviews && deal.reviews.length > 0
    ? (deal.reviews.reduce((acc, r) => acc + r.rating, 0) / deal.reviews.length).toFixed(1)
    : null;

  const totalScore = (deal.upvotes || 0) - (deal.downvotes || 0);

  const distanceText = currentCenter
    ? calculateDistance(currentCenter.lat, currentCenter.lng, deal.lat, deal.lng)
    : null;

  const directionsUrl = `https://maps.apple.com/?q=${encodeURIComponent(deal.storeName || deal.title)}&ll=${deal.lat},${deal.lng}`;

  return (
    <article
      className={`item-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelectDeal(deal)}
      onMouseEnter={() => onFocusDeal?.(deal)}
    >
      {/* 1. Visual Photo Scrim */}
      <div className="card-image-wrapper">
        <img
          src={deal.images?.[0] || 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800'}
          alt={deal.title}
          className="card-img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800';
          }}
        />
        <div className="card-image-gradient" />

        {/* Top Badges Row */}
        <div className="card-top-badges">
          <span className="card-cat-badge" style={{ '--badge-tint': categoryObj.color }}>
            <span className="cat-badge-emoji">{categoryObj.icon}</span>
            <span>{categoryObj.label}</span>
          </span>

          {discountPercent > 0 && (
            <span className="card-discount-chip">
              Save {discountPercent}%
            </span>
          )}
        </div>

        {/* Top Right Save Bookmark */}
        <button
          type="button"
          className={`card-bookmark-btn ${isSaved ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(deal.id);
          }}
          title={isSaved ? 'Remove from saved wishlist' : 'Save spot'}
          aria-label={isSaved ? `Remove ${deal.title} from saved` : `Save ${deal.title}`}
        >
          <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        {/* Bottom Hero Price Plaque */}
        <div className="card-price-plaque">
          <div className="price-row">
            <span className="price-hero price-tabular">
              {deal.price === 0 ? 'FREE' : `$${deal.price.toFixed(2)}`}
            </span>
            {deal.regularPrice > deal.price && (
              <span className="price-strikethrough price-tabular">${deal.regularPrice.toFixed(2)}</span>
            )}
          </div>

          {distanceText && (
            <div className="card-distance-tag">
              <Navigation size={12} className="distance-nav-icon" />
              <span>{distanceText}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Editorial Card Body */}
      <div className="card-content">
        <h3 className="card-title">{deal.title}</h3>

        <div className="card-location-row">
          <MapPin size={14} className="location-pin-icon" />
          <span className="card-store-name">{deal.storeName}</span>
          <span className="card-location-comma">,</span>
          <span className="card-city-name">{deal.city}</span>
        </div>

        <p className="card-description">{deal.description}</p>

        {deal.tags && deal.tags.length > 0 && (
          <div className="card-tags-list">
            {deal.tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="card-tag-pill">#{tag}</span>
            ))}
          </div>
        )}

        {/* 3. Card Meta & Community Action Bar */}
        <div className="card-footer-bar">
          <div className="card-rating-col">
            {avgRating ? (
              <div className="card-rating-flex">
                <Star size={15} fill="#f59e0b" color="#f59e0b" />
                <span className="card-rating-score">{avgRating}</span>
                <span className="card-reviews-count">
                  ({deal.reviews.length})
                </span>
              </div>
            ) : (
              <span className="card-new-spot-badge">★ New find</span>
            )}
          </div>

          <div className="card-actions-group" onClick={(e) => e.stopPropagation()}>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="card-nav-link"
              title="Open directions in Apple Maps"
            >
              <Navigation size={12} />
              <span>Map</span>
            </a>

            <div className="vote-capsule">
              <button
                type="button"
                className={`vote-btn up ${userVote === 'up' ? 'active' : ''}`}
                onClick={() => onUpvote(deal.id)}
                title="Upvote cheap deal"
                aria-label="Upvote deal"
              >
                <ThumbsUp size={13} />
              </button>
              <span className="vote-score price-tabular">{totalScore}</span>
              <button
                type="button"
                className={`vote-btn down ${userVote === 'down' ? 'active' : ''}`}
                onClick={() => onDownvote(deal.id)}
                title="Downvote"
                aria-label="Downvote deal"
              >
                <ThumbsDown size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
