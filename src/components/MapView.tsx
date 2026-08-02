import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Search, Plus, MapPin, Layers, Info, Globe, Eye, EyeOff, 
  Navigation, Box, ShieldCheck, Compass, Sparkles, SlidersHorizontal,
  X, RotateCcw, RotateCw, Check, Mountain, Layers3, Flame
} from 'lucide-react';
import { LocationItem, LocationType, CountryCode } from '../types';

interface MapViewProps {
  locations: LocationItem[];
  onSelectLocation: (location: LocationItem) => void;
  onOpenAddLocation: (lat?: number, lng?: number) => void;
  isHeaderHidden?: boolean;
  onToggleHideHeader?: () => void;
  theme?: string;
}

type TileProvider = 'dark' | 'satellite' | 'street' | 'topo';

export const MapView: React.FC<MapViewProps> = ({
  locations,
  onSelectLocation,
  onOpenAddLocation,
  isHeaderHidden = false,
  onToggleHideHeader,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);

  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [activeLayer, setActiveLayer] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [baseTile, setBaseTile] = useState<TileProvider>('dark');
  const [is3DMode, setIs3DMode] = useState<boolean>(false);
  const [pitch, setPitch] = useState<number>(35); // 3D Tilt angle
  const [rotation, setRotation] = useState<number>(0); // 3D Heading angle
  const [showOverlays, setShowOverlays] = useState<boolean>(true);
  const [userLocating, setUserLocating] = useState<boolean>(false);
  const [isFilterCircleOpen, setIsFilterCircleOpen] = useState<boolean>(false);

  // Map Tile Providers Config
  const tileUrls: Record<TileProvider, { url: string; subdomains?: string; attribution: string; label: string; icon: string }> = {
    dark: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      subdomains: 'abcd',
      attribution: '&copy; CARTO &copy; OpenStreetMap',
      label: 'Dark Cadastre',
      icon: '🌙',
    },
    satellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri, Maxar, Earthstar Geographics',
      label: 'HD Satellite',
      icon: '🛰️',
    },
    street: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap contributors',
      label: 'Street Vector',
      icon: '🗺️',
    },
    topo: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri, HERE, Garmin, USGS',
      label: 'Physical Topo',
      icon: '🏔️',
    },
  };

  // Map Initialization
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [2.0, 38.5], // Greater East Africa Center
      zoom: 5,
      minZoom: 4,
      maxZoom: 18,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Initial tile layer
    const initialTile = L.tileLayer(tileUrls.dark.url, {
      attribution: tileUrls.dark.attribution,
      subdomains: tileUrls.dark.subdomains || 'abc',
      maxZoom: 19,
    }).addTo(map);

    tileLayerRef.current = initialTile;

    const layerGroup = L.layerGroup().addTo(map);
    const overlayGroup = L.layerGroup().addTo(map);

    layerGroupRef.current = layerGroup;
    overlayGroupRef.current = overlayGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Handle Country Focus Center
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    switch (selectedCountry) {
      case 'Kenya':
        map.setView([0.02, 37.9], 6, { animate: true });
        break;
      case 'Tanzania':
        map.setView([-6.3, 35.0], 6, { animate: true });
        break;
      case 'Uganda':
        map.setView([1.37, 32.2], 7, { animate: true });
        break;
      case 'Ethiopia':
        map.setView([9.14, 40.4], 6, { animate: true });
        break;
      case 'Somalia':
        map.setView([5.15, 46.2], 6, { animate: true });
        break;
      default:
        map.setView([2.0, 38.5], 5, { animate: true });
        break;
    }
  }, [selectedCountry]);

  // Base Tile Switching
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const conf = tileUrls[baseTile];
    const newTile = L.tileLayer(conf.url, {
      attribution: conf.attribution,
      subdomains: conf.subdomains || 'abc',
      maxZoom: 19,
    }).addTo(map);

    tileLayerRef.current = newTile;
  }, [baseTile]);

  // Regional Overlays (East Africa Mining Zones)
  useEffect(() => {
    const overlayGroup = overlayGroupRef.current;
    if (!overlayGroup) return;

    overlayGroup.clearLayers();

    if (!showOverlays) return;

    // Zone 1: Kenya Tsavorite Gem Corridor
    const tsavoritePoly = L.polygon(
      [
        [-3.2, 38.0],
        [-3.2, 38.6],
        [-3.8, 38.6],
        [-3.8, 38.0],
      ],
      {
        color: '#10b981',
        weight: 2,
        dashArray: '5, 5',
        fillColor: '#10b981',
        fillOpacity: 0.15,
      }
    ).bindPopup(`
      <div style="font-family: sans-serif; padding: 4px;">
        <span style="background: #d1fae5; color: #047857; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px;">KENYA AMZ</span>
        <h4 style="margin: 4px 0 2px 0; font-size: 14px; font-weight: 700;">Tsavorite Gemstone Belt</h4>
        <p style="margin: 0; font-size: 11px; color: #475569;">Taita Taveta • Premier Tsavorite garnet & ruby deposit corridor.</p>
      </div>
    `);

    // Zone 2: Tanzania Merelani Tanzanite Zone
    const tanzanitePoly = L.polygon(
      [
        [-3.4, 36.8],
        [-3.4, 37.2],
        [-3.8, 37.2],
        [-3.8, 36.8],
      ],
      {
        color: '#06b6d4',
        weight: 2,
        dashArray: '5, 5',
        fillColor: '#06b6d4',
        fillOpacity: 0.18,
      }
    ).bindPopup(`
      <div style="font-family: sans-serif; padding: 4px;">
        <span style="background: #cff4fc; color: #055160; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px;">TANZANIA PROTECTED ZONE</span>
        <h4 style="margin: 4px 0 2px 0; font-size: 14px; font-weight: 700;">Merelani Tanzanite Reserve</h4>
        <p style="margin: 0; font-size: 11px; color: #475569;">Manyara Region • The single commercial source of Tanzanite on Earth.</p>
      </div>
    `);

    // Zone 3: Uganda Karamoja Gold Belt
    const karamojaPoly = L.polygon(
      [
        [2.1, 34.2],
        [2.1, 34.8],
        [2.8, 34.8],
        [2.8, 34.2],
      ],
      {
        color: '#f59e0b',
        weight: 2,
        dashArray: '5, 5',
        fillColor: '#f59e0b',
        fillOpacity: 0.15,
      }
    ).bindPopup(`
      <div style="font-family: sans-serif; padding: 4px;">
        <span style="background: #fef3c7; color: #b45309; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px;">UGANDA GOLD BELT</span>
        <h4 style="margin: 4px 0 2px 0; font-size: 14px; font-weight: 700;">Karamoja Mineral Zone</h4>
        <p style="margin: 0; font-size: 11px; color: #475569;">Northeastern Uganda • Emerging alluvial gold and vein deposits.</p>
      </div>
    `);

    // Zone 4: Ethiopia Welo Opal Fields
    const opalPoly = L.polygon(
      [
        [11.2, 39.2],
        [11.2, 39.9],
        [11.8, 39.9],
        [11.8, 39.2],
      ],
      {
        color: '#ec4899',
        weight: 2,
        dashArray: '5, 5',
        fillColor: '#ec4899',
        fillOpacity: 0.15,
      }
    ).bindPopup(`
      <div style="font-family: sans-serif; padding: 4px;">
        <span style="background: #fce7f3; color: #9d174d; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px;">ETHIOPIA GEM ZONE</span>
        <h4 style="margin: 4px 0 2px 0; font-size: 14px; font-weight: 700;">Welo Hydrophane Opal Field</h4>
        <p style="margin: 0; font-size: 11px; color: #475569;">Amhara Region • Volcanic ignimbrite opal deposits.</p>
      </div>
    `);

    overlayGroup.addLayer(tsavoritePoly);
    overlayGroup.addLayer(tanzanitePoly);
    overlayGroup.addLayer(karamojaPoly);
    overlayGroup.addLayer(opalPoly);
  }, [showOverlays]);

  // Update Markers on filter / search / country
  useEffect(() => {
    const layerGroup = layerGroupRef.current;
    if (!layerGroup) return;

    layerGroup.clearLayers();

    const q = searchQuery.toLowerCase().trim();

    const filtered = locations.filter((loc) => {
      // Country match
      if (selectedCountry !== 'all' && loc.country !== selectedCountry) {
        return false;
      }

      // Type match
      let layerMatch = true;
      if (activeLayer !== 'all') {
        if (activeLayer === 'user') {
          layerMatch = !!loc.userId;
        } else if (activeLayer === 'discovery') {
          layerMatch = loc.type === 'discovery' || loc.type === 'user';
        } else {
          layerMatch = loc.type === activeLayer;
        }
      }

      // Search match
      let searchMatch = true;
      if (q) {
        searchMatch =
          loc.name.toLowerCase().includes(q) ||
          loc.county.toLowerCase().includes(q) ||
          loc.country.toLowerCase().includes(q) ||
          loc.type.toLowerCase().includes(q) ||
          (loc.description && loc.description.toLowerCase().includes(q)) ||
          (loc.shop && loc.shop.toLowerCase().includes(q)) ||
          (loc.products && loc.products.toLowerCase().includes(q));
      }

      return layerMatch && searchMatch;
    });

    filtered.forEach((loc) => {
      const color = getColor(loc.type);
      const iconSymbol = getIconSymbol(loc.type);

      const customIcon = L.divIcon({
        className: 'custom-maliasili-pin',
        html: `
          <div style="
            background: ${color};
            width: 38px;
            height: 38px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2.5px solid #ffffff;
            box-shadow: 0 6px 18px rgba(0,0,0,0.6);
            color: #ffffff;
            font-size: 16px;
            cursor: pointer;
            transition: transform 0.2s ease;
          " class="hover:scale-110">
            ${iconSymbol}
          </div>
        `,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
        popupAnchor: [0, -19],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: customIcon });

      const popupContent = document.createElement('div');
      popupContent.style.color = '#0f172a';
      popupContent.style.minWidth = '230px';
      popupContent.style.fontFamily = 'sans-serif';
      popupContent.innerHTML = `
        <div style="padding: 4px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; color: #475569;">
              ${loc.type} • ${loc.country || 'East Africa'}
            </span>
            ${loc.verified ? `<span style="font-size: 10px; background: #fef3c7; color: #d97706; font-weight: 700; padding: 2px 6px; border-radius: 4px;">✓ Verified</span>` : ''}
          </div>
          <h4 style="margin: 6px 0 2px 0; font-size: 15px; font-weight: 700; color: #0f172a;">${loc.name}</h4>
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #64748b; font-weight: 500;">📍 ${loc.county}, ${loc.country}</p>
          ${loc.value ? `<p style="margin: 0 0 6px 0; font-size: 12px; color: #059669; font-weight: 700;">💰 Value: ${loc.value}</p>` : ''}
          ${loc.products ? `<p style="margin: 0 0 6px 0; font-size: 11px; color: #2563eb; font-weight: 600;">📦 Products: ${loc.products}</p>` : ''}
          <p style="margin: 0 0 8px 0; font-size: 11px; color: #334155; line-height: 1.4;">${loc.description || ''}</p>
          <button id="pop-btn-${loc.id}" style="
            width: 100%;
            background: #d97706;
            color: #ffffff;
            border: none;
            padding: 7px 12px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          ">View Full Intelligence</button>
        </div>
      `;

      popupContent.querySelector(`#pop-btn-${loc.id}`)?.addEventListener('click', (e) => {
        e.preventDefault();
        onSelectLocation(loc);
      });

      marker.bindPopup(popupContent);
      layerGroup.addLayer(marker);
    });
  }, [locations, selectedCountry, activeLayer, searchQuery]);

  // Geolocation Handler
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setUserLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocating(false);
        const map = mapInstanceRef.current;
        if (!map) return;

        const { latitude, longitude } = pos.coords;
        map.setView([latitude, longitude], 12, { animate: true });

        const gpsIcon = L.divIcon({
          className: 'gps-user-pin',
          html: `
            <div style="
              background: #3b82f6;
              width: 24px;
              height: 24px;
              border-radius: 50%;
              border: 3px solid #ffffff;
              box-shadow: 0 0 15px #3b82f6;
            "></div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        L.marker([latitude, longitude], { icon: gpsIcon })
          .addTo(map)
          .bindPopup('<div style="font-size:12px; font-weight:bold;">📍 Your Current GPS Coordinates</div>')
          .openPopup();
      },
      () => {
        setUserLocating(false);
        alert('Could not retrieve GPS coordinates.');
      }
    );
  };

  const getColor = (type: LocationType) => {
    switch (type) {
      case 'gemstone':
        return '#06b6d4';
      case 'mineral':
        return '#f43f5e';
      case 'shop':
        return '#eab308';
      case 'equipment':
        return '#3b82f6';
      case 'quarry':
        return '#a855f7';
      case 'trader':
        return '#ec4899';
      case 'discovery':
      case 'user':
        return '#10b981';
      default:
        return '#d97706';
    }
  };

  const getIconSymbol = (type: LocationType) => {
    switch (type) {
      case 'gemstone':
        return '💎';
      case 'mineral':
        return '⚒️';
      case 'shop':
        return '🏪';
      case 'equipment':
        return '🛠️';
      case 'quarry':
        return '🏗️';
      case 'trader':
        return '🤝';
      case 'discovery':
        return '📸';
      case 'user':
        return '📍';
      default:
        return '📍';
    }
  };

  const CATEGORY_OPTIONS = [
    { id: 'all', label: 'All Cadastre Sites', icon: '🌍' },
    { id: 'gemstone', label: 'Gemstones Deposit', icon: '💎' },
    { id: 'mineral', label: 'Industrial Minerals', icon: '⚒️' },
    { id: 'shop', label: 'Licensed Buyer Shops', icon: '🏪' },
    { id: 'equipment', label: 'Mining Machinery', icon: '🛠️' },
    { id: 'discovery', label: 'Field Discoveries', icon: '📸' },
    { id: 'quarry', label: 'Active Quarries', icon: '🏗️' },
  ];

  const activeCategoryObj = CATEGORY_OPTIONS.find((c) => c.id === activeLayer) || CATEGORY_OPTIONS[0];

  return (
    <div className={`relative w-full ${isHeaderHidden ? 'h-screen' : 'h-[calc(100vh-4rem)]'} overflow-hidden flex flex-col transition-all duration-300 ${
      isDark ? 'bg-slate-950' : 'bg-slate-100'
    }`}>

      {/* Atmospheric Fog Lighting in 3D Mode */}
      {is3DMode && (
        <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-amber-500/15 via-slate-950/30 to-transparent pointer-events-none z-10 transition-opacity duration-500" />
      )}

      {/* Streamlined Floating Top Bar */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex items-center justify-between gap-2.5 pointer-events-none">
        
        {/* Left Side: Country Switcher & Search & Focus Header */}
        <div className="pointer-events-auto flex items-center gap-2 max-w-full">
          {/* Country Switcher */}
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs font-bold shadow-2xl focus:outline-none cursor-pointer backdrop-blur-md transition-all ${
              isDark 
                ? 'bg-slate-900/90 border-slate-800 text-amber-400 hover:border-amber-500/50' 
                : 'bg-white/95 border-slate-200 text-slate-900 hover:border-amber-500'
            }`}
          >
            <option value="all">🌍 East Africa (All)</option>
            <option value="Kenya">🇰🇪 Kenya</option>
            <option value="Tanzania">🇹🇿 Tanzania</option>
            <option value="Uganda">🇺🇬 Uganda</option>
            <option value="Ethiopia">🇪🇹 Ethiopia</option>
            <option value="Somalia">🇸🇴 Somalia</option>
          </select>

          {/* Compact Search Bar */}
          <div className={`flex items-center backdrop-blur-md border rounded-xl px-3 py-2 shadow-2xl w-36 sm:w-60 transition-all ${
            isDark ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/40' : 'bg-white/95 border-slate-200 hover:border-amber-500'
          }`}>
            <Search className="w-3.5 h-3.5 text-amber-500 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search gems, county..."
              className={`bg-transparent text-xs focus:outline-none w-full ${
                isDark ? 'text-slate-100 placeholder-slate-400' : 'text-slate-900 placeholder-slate-500'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-400 hover:text-white px-1"
              >
                ×
              </button>
            )}
          </div>

          {/* Focus Map Header Toggle */}
          {onToggleHideHeader && (
            <button
              onClick={onToggleHideHeader}
              className={`p-2 rounded-xl border backdrop-blur-md font-bold text-xs flex items-center gap-1.5 shadow-2xl transition-all cursor-pointer ${
                isHeaderHidden
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-amber-500/20'
                  : isDark
                  ? 'bg-slate-900/90 text-slate-200 border-slate-800 hover:bg-slate-800'
                  : 'bg-white/95 text-slate-800 border-slate-200 hover:bg-slate-100'
              }`}
              title={isHeaderHidden ? 'Show Header' : 'Maximize Map'}
            >
              {isHeaderHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span className="hidden lg:inline">{isHeaderHidden ? 'Nav' : 'Focus'}</span>
            </button>
          )}
        </div>

        {/* Right Side: 3D View Toggle Pill & The Circular Control Toggle Button */}
        <div className="pointer-events-auto flex items-center gap-2 relative">
          
          {/* 3D Mode Quick Button */}
          <button
            onClick={() => setIs3DMode(!is3DMode)}
            className={`px-3 py-2 rounded-xl border backdrop-blur-md text-xs font-extrabold flex items-center gap-1.5 shadow-2xl transition-all cursor-pointer ${
              is3DMode
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 border-amber-300 shadow-amber-500/30'
                : isDark
                ? 'bg-slate-900/90 text-slate-200 border-slate-800 hover:bg-slate-800'
                : 'bg-white/95 text-slate-800 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Box className={`w-4 h-4 ${is3DMode ? 'animate-bounce' : ''}`} />
            <span className="hidden xs:inline">{is3DMode ? '3D Active' : '3D View'}</span>
          </button>

          {/* Single Circular Toggle Button for All Filter & Layer Options */}
          <button
            onClick={() => setIsFilterCircleOpen(!isFilterCircleOpen)}
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border shadow-2xl flex items-center justify-center transition-all cursor-pointer relative group ${
              isFilterCircleOpen
                ? 'bg-amber-500 text-slate-950 border-amber-300 ring-4 ring-amber-500/30 scale-105'
                : isDark
                ? 'bg-slate-900/95 text-amber-400 border-amber-500/40 hover:bg-slate-800 hover:scale-105'
                : 'bg-white/95 text-amber-600 border-amber-300 hover:bg-slate-100 hover:scale-105'
            }`}
            title="Map Layer & Filter Control Panel"
          >
            {isFilterCircleOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <SlidersHorizontal className="w-5 h-5" />
            )}

            {/* Indicator badge if filter is active */}
            {activeLayer !== 'all' && !isFilterCircleOpen && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full animate-pulse" />
            )}
          </button>

          {/* Floating Circle Menu Overlay Panel */}
          {isFilterCircleOpen && (
            <div className="absolute top-14 right-0 w-80 bg-slate-900/95 border border-slate-800/90 backdrop-blur-xl rounded-2xl shadow-2xl p-4 z-[500] space-y-4 animate-in fade-in zoom-in-95 duration-200">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                  <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                  <span>Map Controls & Filters</span>
                </div>
                <button
                  onClick={() => setIsFilterCircleOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800/60"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Category Layers */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Resource Filter Layer
                </div>
                <div className="grid grid-cols-1 gap-1 max-h-48 overflow-y-auto pr-1">
                  {CATEGORY_OPTIONS.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveLayer(cat.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer border ${
                        activeLayer === cat.id
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-bold'
                          : 'bg-slate-950/60 text-slate-300 border-slate-800/60 hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </span>
                      {activeLayer === cat.id && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cartography Tile Provider */}
              <div className="space-y-2 border-t border-slate-800/80 pt-3">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Base Cartography Style
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(tileUrls) as TileProvider[]).map((tileKey) => {
                    const t = tileUrls[tileKey];
                    const isSelected = baseTile === tileKey;
                    return (
                      <button
                        key={tileKey}
                        onClick={() => setBaseTile(tileKey)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-md'
                            : 'bg-slate-950/60 text-slate-300 border-slate-800/60 hover:bg-slate-800'
                        }`}
                      >
                        <span>{t.icon}</span>
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Overlays & Utilities */}
              <div className="space-y-2 border-t border-slate-800/80 pt-3">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Map Utilities & Belts
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setShowOverlays(!showOverlays)}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                      showOverlays
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{showOverlays ? 'AMZ Belts On' : 'AMZ Belts Off'}</span>
                  </button>

                  <button
                    onClick={handleLocateUser}
                    className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                      userLocating
                        ? 'bg-amber-500 text-slate-950 animate-spin'
                        : 'bg-slate-950 text-amber-400 border-slate-800 hover:bg-slate-800'
                    }`}
                    title="Find My GPS Location"
                  >
                    <Navigation className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* Floating 3D Controls HUD Bar (Visible when 3D mode is active) */}
      {is3DMode && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[400] bg-slate-900/90 border border-amber-500/30 backdrop-blur-md px-4 py-2 rounded-2xl shadow-2xl flex items-center gap-3 text-xs">
          
          <div className="flex items-center gap-1.5 text-amber-400 font-extrabold border-r border-slate-800 pr-3">
            <Box className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>3D ELEVATION HUD</span>
          </div>

          {/* Tilt Controls */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400 font-semibold mr-1">Tilt:</span>
            {[25, 40, 55].map((angle) => (
              <button
                key={angle}
                onClick={() => setPitch(angle)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  pitch === angle
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {angle}°
              </button>
            ))}
          </div>

          {/* Rotation Controls */}
          <div className="flex items-center gap-1 border-l border-slate-800 pl-3">
            <button
              onClick={() => setRotation((prev) => prev - 15)}
              className="p-1 rounded-lg bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              title="Rotate Camera Left"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setPitch(35);
                setRotation(0);
              }}
              className="px-2 py-0.5 rounded-lg bg-slate-950 text-amber-400 hover:text-amber-300 font-bold text-[10px] transition-all cursor-pointer"
              title="Reset 3D Camera Orientation"
            >
              Reset
            </button>
            <button
              onClick={() => setRotation((prev) => prev + 15)}
              className="p-1 rounded-lg bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              title="Rotate Camera Right"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      )}

      {/* Actual Map Canvas Container with 3D Matrix Transform */}
      <div 
        className="w-full h-full z-0 origin-bottom transition-transform duration-700 ease-out"
        style={
          is3DMode
            ? {
                transform: `perspective(1200px) rotateX(${pitch}deg) rotateZ(${rotation}deg) scale(1.05)`,
                transformStyle: 'preserve-3d',
                filter: 'drop-shadow(0 25px 35px rgba(0,0,0,0.8))',
              }
            : {}
        }
      >
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>

      {/* Bottom Floating Information & Add Spot CTA Bar */}
      <div className="absolute bottom-4 left-4 right-4 z-[400] pointer-events-none flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className={`pointer-events-auto backdrop-blur-md border px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 shadow-2xl ${
          isDark ? 'bg-slate-900/90 border-slate-800 text-slate-300' : 'bg-white/95 border-slate-200 text-slate-700'
        }`}>
          <Info className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Select any pin on map or filter by category to inspect East African mineral deposits.</span>
        </div>

        <button
          onClick={() => onOpenAddLocation()}
          className="pointer-events-auto flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl shadow-2xl transition-all active:scale-95 text-xs sm:text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Location Spot</span>
        </button>
      </div>

    </div>
  );
};
