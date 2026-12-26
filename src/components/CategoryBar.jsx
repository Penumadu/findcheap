import React from 'react';
import { CATEGORIES } from '../data/initialDeals';
import { ArrowUpDown } from 'lucide-react';

export default function CategoryBar({
  selectedCategory,
  onCategoryChange,
  maxPrice,
  onMaxPriceChange,
  sortBy,
  onSortByChange,
  totalResultsCount
}) {
  return (
    <div className="category-bar-wrapper">
      <div className="category-bar-container">
        {/* Category Pills List */}
        <div className="category-pills-scroll" role="tablist" aria-label="Deal categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              className={`cat-pill ${selectedCategory === cat.id ? 'active' : ''}`}
              style={{ '--cat-accent': cat.color }}
              onClick={() => onCategoryChange(cat.id)}
            >
              <span className="cat-icon">{cat.icon}</span>
              <span className="cat-label">{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Filter Controls: Max Price & Sort By */}
        <div className="filter-controls-group">
          <div className="price-filter-box">
            <span className="filter-label">Max Price:</span>
            <div className="price-buttons">
              {[
                { label: 'All', value: 100 },
                { label: 'Free', value: 0 },
                { label: '< $2', value: 2 },
                { label: '< $5', value: 5 },
                { label: '< $10', value: 10 }
              ].map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`price-btn ${maxPrice === p.value ? 'active' : ''}`}
                  onClick={() => onMaxPriceChange(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sort-dropdown-box">
            <ArrowUpDown size={14} className="sort-icon" />
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              aria-label="Sort deals by"
            >
              <option value="upvotes">🔥 Most Popular</option>
              <option value="distance">📍 Nearest to Map Center</option>
              <option value="cheapest">💰 Cheapest First</option>
              <option value="savings">🎁 Highest Savings %</option>
              <option value="rating">⭐ Highest Rated</option>
              <option value="recent">⏱️ Most Recent</option>
            </select>
          </div>

          <div className="results-counter-badge">
            {totalResultsCount} {totalResultsCount === 1 ? 'spot' : 'spots'}
          </div>
        </div>
      </div>
    </div>
  );
}
