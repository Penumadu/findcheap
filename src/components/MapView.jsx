import React, { useState, useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { CATEGORIES } from '../data/initialDeals';
import {
  MapPin, Globe, Sun, Moon, ArrowUpRight, X, ChevronRight, Sparkles
} from 'lucide-react';

const TILE_LAYERS = {
  light: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri'
  }
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function MapView({
  deals = [],
  selectedDeal,
  focusedDeal: externalFocusedDeal,
  onSelectDeal,
  onClearFocus,
  center,
  onMapClick,
  isAddingPinMode,
  onCancelPinPick,
  mapTheme = 'light',
  userLocation,
  onSetMapTheme
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const isAddingPinRef = useRef(isAddingPinMode);
  const onMapClickRef = useRef(onMapClick);

  const [pinFocusedDeal, setPinFocusedDeal] = useState(null);
  const focusedDeal = selectedDeal || pinFocusedDeal || externalFocusedDeal || null;

  useEffect(() => {
    isAddingPinRef.current = isAddingPinMode;
  }, [isAddingPinMode]);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialLat = center?.lat || 43.6532;
    const initialLng = center?.lng || -79.3832;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 12,
      zoomControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tileCfg = TILE_LAYERS.light;
    const tileLayer = L.tileLayer(tileCfg.url, {
      attribution: tileCfg.attribution,
      maxZoom: 19
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    map.on('click', (e) => {
      if (isAddingPinRef.current && onMapClickRef.current) {
        onMapClickRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    });

    mapInstanceRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersLayer;

    // Ensure proper sizing after flex layout settles & when viewMode resizes container
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
    };
    // Map initializes once; subsequent center/theme updates are handled by dedicated effects
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap tile layer when mapTheme changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const tileCfg = TILE_LAYERS[mapTheme] || TILE_LAYERS.light;
    tileLayerRef.current = L.tileLayer(tileCfg.url, {
      attribution: tileCfg.attribution,
      maxZoom: 19
    }).addTo(map);
  }, [mapTheme]);

  // Pan map when center prop changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !center?.lat || !center?.lng) return;
    map.flyTo([center.lat, center.lng], 12, { duration: 0.7 });
  }, [center?.lat, center?.lng]);

  // Pan gently when a deal is explicitly selected
  useEffect(() => {
    const map = mapInstanceRef.current;
    const lat = selectedDeal?.lat;
    const lng = selectedDeal?.lng;
    if (!map || !lat || !lng) return;
    map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.6 });
  }, [selectedDeal?.id, selectedDeal?.lat, selectedDeal?.lng]);

  // Render deal markers
  useEffect(() => {
    const markersLayer = markersLayerRef.current;
    if (!markersLayer) return;

    markersLayer.clearLayers();

    const activeId = selectedDeal?.id || focusedDeal?.id;

    deals.forEach((deal) => {
      if (typeof deal.lat !== 'number' || typeof deal.lng !== 'number') return;

      const catObj = CATEGORIES.find(c => c.id === deal.category) || CATEGORIES[0];
      const priceLabel = deal.price === 0 ? 'FREE' : `$${deal.price.toFixed(2)}`;
      const isActive = activeId === deal.id;

      const icon = L.divIcon({
        className: 'custom-leaflet-marker-wrapper',
        html: `
          <div class="custom-map-marker ${isActive ? 'selected' : ''}" style="--category-color: ${catObj.color}">
            ${isActive ? '<div class="marker-pulse"></div>' : ''}
            <div class="marker-card">
              <span class="marker-icon">${catObj.icon}</span>
              <span class="marker-price price-tabular">${escapeHtml(priceLabel)}</span>
            </div>
            <div class="marker-pin-tip"></div>
          </div>
        `,
        iconSize: [86, 40],
        iconAnchor: [43, 40]
      });

      const marker = L.marker([deal.lat, deal.lng], {
        icon,
        zIndexOffset: isActive ? 1000 : 0
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (isAddingPinRef.current && onMapClickRef.current) {
          onMapClickRef.current({ lat: deal.lat, lng: deal.lng });
          return;
        }
        setPinFocusedDeal(deal);
      });

      markersLayer.addLayer(marker);
    });
  }, [deals, selectedDeal?.id, focusedDeal?.id]);

  // Render user GPS location marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }

    if (userLocation?.lat && userLocation?.lng) {
      const userIcon = L.divIcon({
        className: 'user-gps-marker-wrapper',
        html: '<div class="user-gps-dot"><div class="user-gps-ring"></div></div>',
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: userIcon,
        interactive: false,
        zIndexOffset: 900
      }).addTo(map);
    }
  }, [userLocation?.lat, userLocation?.lng]);

  // Active location for external navigation links
  const activeLocation = useMemo(() => {
    if (focusedDeal) {
      return {
        lat: focusedDeal.lat,
        lng: focusedDeal.lng,
        name: `${focusedDeal.storeName}, ${focusedDeal.address || focusedDeal.city}`,
        storeName: focusedDeal.storeName
      };
    }
    return {
      lat: center?.lat || 43.6532,
      lng: center?.lng || -79.3832,
      name: `${center?.name || 'Toronto, ON'}, Canada`,
      storeName: center?.name || 'City Center'
    };
  }, [focusedDeal, center]);

  const appleMapsUrl = `https://maps.apple.com/?q=${encodeURIComponent(activeLocation.storeName || activeLocation.name)}&ll=${activeLocation.lat},${activeLocation.lng}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeLocation.storeName ? `${activeLocation.storeName}, ${activeLocation.name}` : `${activeLocation.lat},${activeLocation.lng}`)}`;

  return (
    <div className={`clean-map-container ${isAddingPinMode ? 'pin-drop-cursor' : ''}`}>
      {/* 1. Sleek Floating Top Control Header */}
      <div className="map-floating-header">
        <div className="map-badge-city">
          <MapPin size={14} className="location-pin-icon" />
          <span className="map-badge-name">
            {focusedDeal ? focusedDeal.storeName : (center?.name || 'Toronto, ON')}
          </span>
          <span className="map-badge-count">
            ({deals.length} {deals.length === 1 ? 'spot' : 'spots'})
          </span>
        </div>

        <div className="map-controls-group">
          <div className="map-type-pills" role="group" aria-label="Map style">
            <button
              type="button"
              className={`type-pill ${mapTheme === 'light' ? 'active' : ''}`}
              onClick={() => onSetMapTheme?.('light')}
              title="Light Map"
            >
              <Sun size={13} />
              <span>Light</span>
            </button>

            <button
              type="button"
              className={`type-pill ${mapTheme === 'dark' ? 'active' : ''}`}
              onClick={() => onSetMapTheme?.('dark')}
              title="Dark Map"
            >
              <Moon size={13} />
              <span>Dark</span>
            </button>

            <button
              type="button"
              className={`type-pill ${mapTheme === 'satellite' ? 'active' : ''}`}
              onClick={() => onSetMapTheme?.('satellite')}
              title="Satellite View"
            >
              <Globe size={13} />
              <span>Satellite</span>
            </button>
          </div>

          <div className="map-directions-links">
            <a
              href={appleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="direct-nav-btn apple"
              title="Open in Apple Maps"
            >
              <span>🍏 Apple Maps</span>
              <ArrowUpRight size={12} />
            </a>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="direct-nav-btn google"
              title="Open in Google Maps"
            >
              <span>🗺️ Google Maps</span>
              <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </div>

      {/* 2. Interactive Leaflet Map Canvas */}
      <div ref={mapContainerRef} className="clean-map-frame-wrapper" />

      {/* 3. Focused Deal Floating Bottom Pill */}
      {focusedDeal && !isAddingPinMode && (
        <div className="focused-spot-mini-bar">
          <div className="mini-bar-info">
            <span className="mini-price price-tabular">
              {focusedDeal.price === 0 ? 'FREE' : `$${focusedDeal.price.toFixed(2)}`}
            </span>
            <div className="mini-text-col">
              <span className="mini-title">{focusedDeal.title}</span>
              <span className="mini-store">📍 {focusedDeal.storeName}</span>
            </div>
          </div>

          <div className="mini-bar-actions">
            <button
              type="button"
              className="mini-btn-details"
              onClick={() => onSelectDeal(focusedDeal)}
            >
              <span>Details</span>
              <ChevronRight size={14} />
            </button>

            <a
              href={`https://maps.apple.com/?q=${encodeURIComponent(focusedDeal.storeName || focusedDeal.title)}&ll=${focusedDeal.lat},${focusedDeal.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mini-btn-nav"
              title="Directions in Apple Maps"
            >
              🍏 Nav
            </a>

            <button
              type="button"
              className="mini-btn-close"
              onClick={() => {
                setPinFocusedDeal(null);
                onClearFocus?.();
              }}
              title="Close preview"
              aria-label="Close preview"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Pin-Drop Banner */}
      {isAddingPinMode && (
        <div className="map-pin-mode-badge">
          <Sparkles size={15} className="icon-amber" />
          <span>Click anywhere on the map to drop your spot&apos;s pin</span>
          <button
            type="button"
            className="pin-mode-cancel-btn"
            onClick={onCancelPinPick}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
