import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Compass, CheckCircle2, AlertCircle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { CountryCode } from '../types';

interface LocationPinPickerProps {
  lat: number;
  lng: number;
  onChangeLocation: (lat: number, lng: number, guessedCounty?: string) => void;
  country?: CountryCode;
  theme?: string;
  label?: string;
}

// Custom Leaflet Pin Icon
const pinIcon = L.divIcon({
  className: 'custom-pin-picker-icon',
  html: `
    <div style="position: relative; width: 32px; height: 32px; display: flex; items-center; justify-content: center;">
      <div style="position: absolute; width: 36px; height: 36px; border-radius: 50%; background: rgba(245, 158, 11, 0.25); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
      <div style="width: 28px; height: 28px; border-radius: 50%; background: #f59e0b; border: 3px solid #020617; box-shadow: 0 4px 12px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; color: #020617; font-weight: bold;">
        📍
      </div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

export const LocationPinPicker: React.FC<LocationPinPickerProps> = ({
  lat,
  lng,
  onChangeLocation,
  country = 'Kenya',
  theme = 'dark',
  label = 'Pin Location on Map or Auto-Detect GPS',
}) => {
  const isDark = theme === 'dark';
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string>('');
  const [gpsSuccess, setGpsSuccess] = useState<boolean>(false);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [placeName, setPlaceName] = useState<string>('');

  // Default East Africa Center default if invalid lat/lng
  const currentLat = !isNaN(lat) && lat !== 0 ? lat : -3.416;
  const currentLng = !isNaN(lng) && lng !== 0 ? lng : 38.297;

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [currentLat, currentLng],
        zoom: 12,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Add Tile Layer
      const tileUrl = isDark
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      L.tileLayer(tileUrl, {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      }).addTo(map);

      // Add Draggable Marker
      const marker = L.marker([currentLat, currentLng], {
        icon: pinIcon,
        draggable: true,
      }).addTo(map);

      marker.on('dragend', () => {
        const position = marker.getLatLng();
        handleNewCoordinates(position.lat, position.lng);
      });

      // Map Click to Move Pin
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat: clickLat, lng: clickLng } = e.latlng;
        marker.setLatLng([clickLat, clickLng]);
        handleNewCoordinates(clickLat, clickLng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
    } else {
      // Update map center & marker position if props change
      if (markerRef.current) {
        markerRef.current.setLatLng([currentLat, currentLng]);
      }
    }
  }, []);

  // Update marker position when lat/lng change from outside
  useEffect(() => {
    if (markerRef.current && mapInstanceRef.current) {
      markerRef.current.setLatLng([currentLat, currentLng]);
    }
  }, [currentLat, currentLng]);

  const handleNewCoordinates = (newLat: number, newLng: number) => {
    // Reverse Geocode estimation or Nominatim fetch
    attemptReverseGeocode(newLat, newLng);
    onChangeLocation(newLat, newLng);
  };

  const attemptReverseGeocode = async (nLat: number, nLng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${nLat}&lon=${nLng}&zoom=10`);
      if (res.ok) {
        const data = await res.json();
        const address = data.address || {};
        const countyOrState = address.county || address.state || address.region || address.town || address.city;
        if (countyOrState) {
          setPlaceName(`${countyOrState}, ${address.country || country}`);
          onChangeLocation(nLat, nLng, countyOrState);
          return;
        }
      }
    } catch (e) {
      // Silent catch
    }
    setPlaceName(`${nLat.toFixed(4)}°, ${nLng.toFixed(4)}°`);
  };

  const handleDetectGPS = () => {
    setIsLocating(true);
    setGpsError('');
    setGpsSuccess(false);

    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;

        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([userLat, userLng], 14, { animate: true });
          markerRef.current.setLatLng([userLat, userLng]);
        }

        handleNewCoordinates(userLat, userLng);
        setIsLocating(false);
        setGpsSuccess(true);
        setTimeout(() => setGpsSuccess(false), 3000);
      },
      (err) => {
        console.error('GPS error:', err);
        setGpsError('Unable to retrieve location. Please grant location permissions or tap on the map.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="space-y-3">
      {/* Label & Primary GPS Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label className={`block text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
          isDark ? 'text-amber-400' : 'text-amber-600'
        }`}>
          <MapPin className="w-4 h-4 shrink-0 text-amber-500" />
          <span>{label}</span>
        </label>

        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={isLocating}
          className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-amber-400/40"
        >
          {isLocating ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Navigation className="w-3.5 h-3.5" />
          )}
          <span>{isLocating ? 'Acquiring Satellite GPS...' : '📍 Allow Location & Drop Pin Here'}</span>
        </button>
      </div>

      {/* GPS Feedback Badges */}
      {gpsError && (
        <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{gpsError}</span>
        </div>
      )}

      {gpsSuccess && (
        <div className="p-2.5 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-xs text-emerald-400 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>GPS Location Pinned! ({currentLat.toFixed(4)}°, {currentLng.toFixed(4)}°)</span>
        </div>
      )}

      {/* Interactive Map Pin Dropper */}
      <div className={`relative rounded-2xl overflow-hidden border ${
        isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-100'
      }`}>
        <div ref={mapContainerRef} className="w-full h-48 sm:h-56 z-10" />

        {/* Floating Instruction Banner */}
        <div className="absolute top-2 left-2 z-[400] bg-slate-950/85 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-xl text-[11px] font-medium text-slate-200 flex items-center gap-1.5 shadow-lg">
          <Compass className="w-3.5 h-3.5 text-amber-400" />
          <span>Tap anywhere on map or drag pin to adjust spot</span>
        </div>

        {/* Selected Coordinates Status Bar */}
        <div className="bg-slate-950/95 border-t border-slate-800 px-3 py-2 flex items-center justify-between text-xs text-slate-300 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="font-sans font-semibold text-slate-400">Pinned Spot:</span>
            <span className="text-amber-400 font-bold">{placeName || `${currentLat.toFixed(4)}°, ${currentLng.toFixed(4)}°`}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-[11px] font-sans text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{showAdvanced ? 'Hide Raw Coordinates' : 'Manual Coordinates'}</span>
            {showAdvanced ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Collapsible Manual Raw Coordinates (For Advanced Users) */}
      {showAdvanced && (
        <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Latitude Number</label>
            <input
              type="number"
              step="any"
              value={lat || ''}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onChangeLocation(isNaN(val) ? 0 : val, lng);
              }}
              placeholder="-3.4160"
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Longitude Number</label>
            <input
              type="number"
              step="any"
              value={lng || ''}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onChangeLocation(lat, isNaN(val) ? 0 : val);
              }}
              placeholder="38.2970"
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};
