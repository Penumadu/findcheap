import React from 'react';
import { CITIES } from '../data/initialDeals';
import {
  MapPin, Search, Plus, Map, LayoutGrid, Split, Bookmark,
  Sun, Moon, Globe, User, LogOut, Navigation, X
} from 'lucide-react';

export default function Header({
  searchQuery,
  onSearchChange,
  selectedCity,
  onCityChange,
  viewMode,
  onViewModeChange,
  savedCount,
  onOpenSavedDrawer,
  onOpenAddModal,
  onLocateUser,
  mapTheme,
  onToggleTheme,
  currentUser,
  onOpenAuthModal,
  onLogout
}) {
  const nextThemeLabel =
    mapTheme === 'light' ? 'Dark' : mapTheme === 'dark' ? 'Satellite' : 'Light';

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Brand Logo */}
        <div
          className="header-brand"
          onClick={() => onViewModeChange('split')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onViewModeChange('split')}
        >
          <div className="brand-icon-wrapper">
            <span className="brand-emoji">🏷️</span>
          </div>
          <div className="brand-text-col">
            <h1 className="brand-title">FindCheap</h1>
            <span className="brand-subtitle">Cheap Food &amp; Deals Map</span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="header-search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search banh mi, poutine, thrift, bagels..."
            className="header-search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search deals"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* City Selector Dropdown & GPS button */}
        <div className="header-city-wrapper">
          <div className="city-select-box">
            <MapPin size={15} className="city-pin-icon" />
            <select
              className="header-city-select"
              value={CITIES.some(c => c.name === selectedCity.name) ? selectedCity.name : '__custom__'}
              onChange={(e) => {
                const city = CITIES.find(c => c.name === e.target.value);
                if (city) onCityChange(city);
              }}
              aria-label="Select city"
            >
              {!CITIES.some(c => c.name === selectedCity.name) && (
                <option value="__custom__">{selectedCity.name}</option>
              )}
              {CITIES.map(city => (
                <option key={city.name} value={city.name}>{city.name}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="locate-me-btn"
            onClick={onLocateUser}
            title="Locate my current position"
            aria-label="Locate my current position"
          >
            <Navigation size={15} />
          </button>
        </div>

        {/* View Mode Toggle (Map, Split, Grid) */}
        <div className="header-view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
            onClick={() => onViewModeChange('map')}
            title="Map View"
          >
            <Map size={15} />
            <span className="view-btn-label">Map</span>
          </button>
          <button
            type="button"
            className={`view-btn ${viewMode === 'split' ? 'active' : ''}`}
            onClick={() => onViewModeChange('split')}
            title="Split View"
          >
            <Split size={15} />
            <span className="view-btn-label">Split</span>
          </button>
          <button
            type="button"
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => onViewModeChange('grid')}
            title="Grid View"
          >
            <LayoutGrid size={15} />
            <span className="view-btn-label">Grid</span>
          </button>
        </div>

        {/* Right Actions: Theme Toggle, Saved Drawer, User Auth, Post Spot */}
        <div className="header-actions">
          <button
            type="button"
            className="icon-action-btn"
            onClick={onToggleTheme}
            title={`Switch to ${nextThemeLabel} theme`}
            aria-label={`Switch to ${nextThemeLabel} theme`}
          >
            {mapTheme === 'dark' ? (
              <Moon size={16} className="icon-indigo" />
            ) : mapTheme === 'satellite' ? (
              <Globe size={16} className="icon-emerald" />
            ) : (
              <Sun size={16} className="icon-amber" />
            )}
          </button>

          <button
            type="button"
            className="icon-action-btn icon-action-relative"
            onClick={onOpenSavedDrawer}
            title="Saved Deals"
            aria-label="Open saved deals"
          >
            <Bookmark size={16} />
            {savedCount > 0 && (
              <span className="saved-badge-counter">{savedCount}</span>
            )}
          </button>

          {currentUser ? (
            <div className="user-profile-badge">
              <img
                src={currentUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.uid}`}
                alt={currentUser.displayName || 'User'}
                className="user-profile-avatar"
              />
              <span className="user-profile-name">
                {currentUser.displayName || 'Spotter'}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="user-logout-btn"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="icon-action-btn auth-trigger-btn"
              onClick={onOpenAuthModal}
              title="Sign in"
              aria-label="Sign in"
            >
              <User size={16} />
            </button>
          )}

          <button
            type="button"
            className="post-deal-btn"
            onClick={onOpenAddModal}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Post Spot</span>
          </button>
        </div>
      </div>
    </header>
  );
}
