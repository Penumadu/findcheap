import React, { useEffect } from 'react';
import { X, Trash2, Bookmark, Sparkles } from 'lucide-react';

export default function SavedDrawer({
  isOpen,
  onClose,
  savedDeals,
  onSelectDeal,
  onRemoveSave
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalSavedValue = savedDeals.reduce((sum, d) => {
    return sum + (d.regularPrice > d.price ? (d.regularPrice - d.price) : 0);
  }, 0);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Saved spots">
        <div className="drawer-header">
          <div className="drawer-title-group">
            <Bookmark size={18} className="icon-primary-filled" />
            <h3 className="drawer-title">Saved Spots ({savedDeals.length})</h3>
          </div>
          <button type="button" className="drawer-close-btn" onClick={onClose} aria-label="Close saved spots">
            <X size={18} />
          </button>
        </div>

        {totalSavedValue > 0 && (
          <div className="drawer-savings-summary">
            <Sparkles size={16} className="icon-emerald" />
            <span>Total Savings Potential: <strong>${totalSavedValue.toFixed(2)}</strong></span>
          </div>
        )}

        <div className="drawer-body">
          {savedDeals.length === 0 ? (
            <div className="empty-drawer-state">
              <div className="empty-icon">🔖</div>
              <h4>No saved deals yet</h4>
              <p>Click the bookmark icon on any cheap deal to save it for quick reference later.</p>
            </div>
          ) : (
            <div className="saved-items-list">
              {savedDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="saved-item-row"
                  onClick={() => { onSelectDeal(deal); onClose(); }}
                >
                  <img
                    src={deal.images?.[0] || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200'}
                    alt={deal.title}
                    className="saved-item-img"
                  />

                  <div className="saved-item-info">
                    <h4 className="saved-item-title">{deal.title}</h4>
                    <span className="saved-item-store">📍 {deal.storeName || deal.address}</span>
                    <div className="saved-item-price-row">
                      <span className="saved-price">{deal.price === 0 ? 'FREE' : `$${deal.price.toFixed(2)}`}</span>
                      {deal.regularPrice > deal.price && (
                        <span className="saved-regular">${deal.regularPrice.toFixed(2)}</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="remove-saved-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveSave(deal.id);
                    }}
                    title="Remove from saved"
                    aria-label={`Remove ${deal.title} from saved`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
