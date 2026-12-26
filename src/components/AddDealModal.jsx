import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { CATEGORIES, CITIES } from '../data/initialDeals';
import { compressImageFile } from '../utils/imageCompress';
import {
  X, MapPin, Upload, Sparkles, AlertCircle, Search, Loader2
} from 'lucide-react';

const SAMPLE_PRESET_IMAGES = [
  { label: 'Bánh Mì / Sandwich', url: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=800' },
  { label: 'Poutine / Fries', url: 'https://images.unsplash.com/photo-1586805608485-aaa3365b315b?w=800' },
  { label: 'Dumplings / Asian Eats', url: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=800' },
  { label: 'Wood-Fired Bagel', url: 'https://images.unsplash.com/photo-1585478259715-876a6a81ae08?w=800' },
  { label: 'Coffee & Pastry', url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800' },
  { label: 'Thrift Clothes / Flannel', url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800' },
  { label: 'Craft Beer / Cocktails', url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800' }
];

const CATEGORY_FALLBACK_IMAGES = {
  food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
  groceries: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
  drinks: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800',
  happyhour: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800',
  thrift: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800',
  tech: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800',
  freebies: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=800'
};

export default function AddDealModal({
  onClose,
  onAddDeal,
  pickedLocation,
  onStartPinPick,
  onShowToast
}) {
  const [title, setTitle] = useState('');
  const [storeName, setStoreName] = useState('');
  const [category, setCategory] = useState('food');
  const [price, setPrice] = useState('');
  const [regularPrice, setRegularPrice] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [selectedCity, setSelectedCity] = useState(CITIES[0].name);
  const [tagsInput, setTagsInput] = useState('');

  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodeMsg, setGeocodeMsg] = useState(() =>
    pickedLocation
      ? `📍 Pin placed at (${pickedLocation.lat.toFixed(4)}, ${pickedLocation.lng.toFixed(4)})`
      : ''
  );

  const [lat, setLat] = useState(pickedLocation ? pickedLocation.lat : CITIES[0].lat);
  const [lng, setLng] = useState(pickedLocation ? pickedLocation.lng : CITIES[0].lng);

  const [photos, setPhotos] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleCitySelect = (cityName) => {
    setSelectedCity(cityName);
    const cityObj = CITIES.find(c => c.name === cityName);
    if (cityObj && !pickedLocation) {
      setLat(cityObj.lat + (Math.random() - 0.5) * 0.02);
      setLng(cityObj.lng + (Math.random() - 0.5) * 0.02);
    }
  };

  const handleGeocodeAddress = async () => {
    const query = `${address} ${selectedCity}`.trim();
    if (!query) {
      setGeocodeMsg('Please enter an address first.');
      return;
    }

    try {
      setIsGeocoding(true);
      setGeocodeMsg('');
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (data && data.length > 0) {
        const foundLat = parseFloat(data[0].lat);
        const foundLng = parseFloat(data[0].lon);
        setLat(foundLat);
        setLng(foundLng);
        setGeocodeMsg(`📍 Located! Pin updated to (${foundLat.toFixed(4)}, ${foundLng.toFixed(4)})`);
        onShowToast?.('Address geocoded successfully!', 'success');
      } else {
        setGeocodeMsg('Address not found. Try "Pick Spot on Map" instead.');
      }
    } catch {
      setGeocodeMsg('Could not geocode address automatically. Please pick on map.');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleFileUpload = async (files) => {
    const validFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    for (const file of validFiles) {
      try {
        const compressed = await compressImageFile(file);
        setPhotos(prev => [...prev, compressed]);
      } catch {
        // Ignore unreadable image files
      }
    }
  };

  const handleAddPresetPhoto = (url) => {
    if (!photos.includes(url)) {
      setPhotos(prev => [...prev, url]);
    }
  };

  const handleRemovePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedPrice = parseFloat(price);
    const parsedRegular = regularPrice !== '' ? parseFloat(regularPrice) : parsedPrice;

    if (!title.trim()) {
      setErrorMsg('Please enter a title for the deal/item.');
      return;
    }
    if (price === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setErrorMsg('Please enter a valid price (use 0 for freebies).');
      return;
    }
    if (!storeName.trim() && !address.trim()) {
      setErrorMsg('Please enter a place/store name or address.');
      return;
    }

    const tagsArray = tagsInput
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(t => t.length > 0);

    const fallbackImg = CATEGORY_FALLBACK_IMAGES[category] || CATEGORY_FALLBACK_IMAGES.food;

    const newDealObj = {
      id: `deal-${Date.now()}`,
      title: title.trim(),
      storeName: storeName.trim() || 'Local Cheap Spot',
      category,
      price: parsedPrice,
      regularPrice: Number.isNaN(parsedRegular) ? parsedPrice : parsedRegular,
      description: description.trim() || 'Great cheap deal submitted by community hunter.',
      address: address.trim() || storeName.trim() || selectedCity,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      city: selectedCity,
      images: photos.length > 0 ? photos : [fallbackImg],
      upvotes: 1,
      downvotes: 0,
      createdAt: new Date().toISOString(),
      postedBy: {
        name: 'You (Deal Spotter)',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120',
        badge: 'New Finder 🌟'
      },
      tags: tagsArray.length > 0 ? tagsArray : ['CheapSpot', 'LocalDeal'],
      reviews: []
    };

    onAddDeal(newDealObj);

    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 }
    });

    onClose();
  };

  const parsedPriceNum = parseFloat(price);
  const parsedRegNum = parseFloat(regularPrice);
  const showSavingsPreview =
    price !== '' &&
    regularPrice !== '' &&
    !Number.isNaN(parsedPriceNum) &&
    !Number.isNaN(parsedRegNum) &&
    parsedRegNum > parsedPriceNum &&
    parsedRegNum > 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container add-deal-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Post a cheap spot">
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>

        <div className="add-modal-header">
          <div className="header-icon-badge">
            <Sparkles size={20} className="icon-primary" />
          </div>
          <div>
            <h2 className="modal-title">Post a Cheap Spot or Item</h2>
            <p className="modal-subtitle">Share cheap food, thrift finds, groceries, or freebies with the community.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="error-banner">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="add-deal-form">
          {/* STEP 1: Basic Info */}
          <div className="form-section">
            <h4 className="section-heading">1. Item &amp; Pricing Details</h4>

            <div className="form-group">
              <label className="input-label">Item / Deal Title *</label>
              <input
                type="text"
                placeholder="e.g. $2.99 Crispy BBQ Pork Bánh Mì or $4.50 Poutine"
                className="form-input"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label className="input-label">Category *</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="input-label">Deal Price ($ CAD) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="2.99 (0 for Free)"
                  className="form-input"
                  required
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="input-label">Regular Price ($ CAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 7.50"
                  className="form-input"
                  value={regularPrice}
                  onChange={e => setRegularPrice(e.target.value)}
                />
              </div>
            </div>

            {showSavingsPreview && (
              <div className="savings-preview-badge">
                🎉 Savings Preview: Save {Math.round(((parsedRegNum - parsedPriceNum) / parsedRegNum) * 100)}% (${(parsedRegNum - parsedPriceNum).toFixed(2)} off)!
              </div>
            )}

            <div className="form-group">
              <label className="input-label">Description &amp; Tips</label>
              <textarea
                placeholder="Portion size, special hours, cash-only rules, flavor notes..."
                className="form-textarea"
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* STEP 2: Location & Address */}
          <div className="form-section">
            <h4 className="section-heading">2. Location &amp; Place Info</h4>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="input-label">Store / Place Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Bánh Mì Ba Lẹ"
                  className="form-input"
                  value={storeName}
                  onChange={e => setStoreName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="input-label">City Preset</label>
                <select
                  className="form-select"
                  value={selectedCity}
                  onChange={e => handleCitySelect(e.target.value)}
                >
                  {CITIES.map(c => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="input-label">Address or Cross Streets</label>
              <div className="geocode-row">
                <input
                  type="text"
                  placeholder="e.g. 354 Spadina Ave, Toronto, ON"
                  className="form-input"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />
                <button
                  type="button"
                  className="geocode-btn"
                  onClick={handleGeocodeAddress}
                  disabled={isGeocoding}
                >
                  {isGeocoding ? <Loader2 size={15} className="spin-icon" /> : <Search size={15} />}
                  <span>Geocode</span>
                </button>
              </div>
              {geocodeMsg && <p className="geocode-feedback">{geocodeMsg}</p>}
            </div>

            <div className="map-picker-banner">
              <div>
                <span className="pin-banner-title">Pin Coordinates on Map:</span>
                <span className="pin-banner-coords">Lat: {Number(lat).toFixed(4)}, Lng: {Number(lng).toFixed(4)}</span>
              </div>
              <button
                type="button"
                className="pin-picker-btn"
                onClick={onStartPinPick}
              >
                <MapPin size={15} />
                <span>Pick Spot on Map</span>
              </button>
            </div>
          </div>

          {/* STEP 3: Upload Photos */}
          <div className="form-section">
            <h4 className="section-heading">3. Upload Photos &amp; Images</h4>

            <div
              className={`dropzone-box ${isDragOver ? 'drag-active' : ''}`}
              onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={e => {
                e.preventDefault();
                setIsDragOver(false);
                handleFileUpload(e.dataTransfer.files);
              }}
            >
              <Upload size={28} className="dropzone-upload-icon" />
              <p className="dropzone-text">
                Drag &amp; drop photos here, or <span className="dropzone-browse-link">browse files</span>
              </p>
              <p className="dropzone-subtext">Supports PNG, JPG, WEBP photos</p>
              <input
                type="file"
                accept="image/*"
                multiple
                className="dropzone-file-input"
                onChange={e => handleFileUpload(e.target.files)}
              />
            </div>

            <div className="preset-photos-box">
              <span className="preset-photos-label">Or pick sample photos:</span>
              <div className="preset-buttons-flex">
                {SAMPLE_PRESET_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`preset-tag-btn ${photos.includes(preset.url) ? 'selected' : ''}`}
                    onClick={() => handleAddPresetPhoto(preset.url)}
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {photos.length > 0 && (
              <div className="uploaded-photos-grid">
                {photos.map((pUrl, pIdx) => (
                  <div key={pIdx} className="uploaded-thumb-card">
                    <img src={pUrl} alt={`Upload ${pIdx + 1}`} />
                    <button
                      type="button"
                      className="remove-photo-badge"
                      onClick={() => handleRemovePhoto(pIdx)}
                      aria-label="Remove photo"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* STEP 4: Tags */}
          <div className="form-group">
            <label className="input-label">Tags (comma separated)</label>
            <input
              type="text"
              placeholder="BanhMi, Chinatown, CashOnly, Under$3"
              className="form-input"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
            />
          </div>

          <div className="form-actions-row">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-deal-btn">
              <Sparkles size={16} />
              <span>Publish Spot</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
