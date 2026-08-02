import React, { useState, useMemo } from 'react';
import { 
  Search, Filter, Store, Gem, HardHat, Handshake, MapPin, Phone, 
  UserCheck, ShieldCheck, Wrench, Sparkles, Crown, Award, Camera, 
  Info, X, ChevronRight, CheckCircle2, Flame, SlidersHorizontal
} from 'lucide-react';
import { LocationItem, LocationType, CountryCode } from '../types';
import { getProspectorBadgeForItem, ProspectorBadgeInfo } from '../utils/prospectorBadges';

interface DirectoryViewProps {
  locations: LocationItem[];
  onSelectLocation: (location: LocationItem) => void;
  theme?: string;
}

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  locations,
  onSelectLocation,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';

  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCounty, setSelectedCounty] = useState<string>('all');
  const [selectedBadgeLevel, setSelectedBadgeLevel] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // Extract unique regions/counties dynamically from locations
  const counties = useMemo(() => {
    const set = new Set<string>();
    locations.forEach((loc) => {
      if (loc.county) set.add(loc.county);
    });
    return Array.from(set).sort();
  }, [locations]);

  // Filter locations
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      // Country match
      if (selectedCountry !== 'all' && loc.country !== selectedCountry) {
        return false;
      }

      // Type match
      let typeMatch = true;
      if (selectedType !== 'all') {
        if (selectedType === 'user') {
          typeMatch = !!loc.userId;
        } else if (selectedType === 'discovery') {
          typeMatch = loc.type === 'discovery';
        } else {
          typeMatch = loc.type === selectedType;
        }
      }

      // County match
      let countyMatch = true;
      if (selectedCounty !== 'all') {
        countyMatch = loc.county === selectedCounty;
      }

      // Badge Level match
      let badgeMatch = true;
      if (selectedBadgeLevel !== 'all') {
        const badge = getProspectorBadgeForItem(loc);
        badgeMatch = badge.level.toString() === selectedBadgeLevel;
      }

      // Search match
      let searchMatch = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        searchMatch =
          loc.name.toLowerCase().includes(q) ||
          loc.county.toLowerCase().includes(q) ||
          (loc.country && loc.country.toLowerCase().includes(q)) ||
          (loc.description && loc.description.toLowerCase().includes(q)) ||
          (loc.shop && loc.shop.toLowerCase().includes(q)) ||
          (loc.products && loc.products.toLowerCase().includes(q)) ||
          (loc.material && loc.material.toLowerCase().includes(q));
      }

      return typeMatch && countyMatch && badgeMatch && searchMatch;
    });
  }, [locations, selectedCountry, selectedType, selectedCounty, selectedBadgeLevel, searchQuery]);

  const getTypeBadgeStyle = (type: LocationType) => {
    switch (type) {
      case 'gemstone':
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
      case 'mineral':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'shop':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'equipment':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'quarry':
        return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'trader':
        return 'bg-pink-500/15 text-pink-400 border-pink-500/30';
      case 'discovery':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      default:
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    }
  };

  const getTypeIcon = (type: LocationType) => {
    switch (type) {
      case 'gemstone':
        return <Gem className="w-3.5 h-3.5" />;
      case 'mineral':
        return <MapPin className="w-3.5 h-3.5" />;
      case 'shop':
        return <Store className="w-3.5 h-3.5" />;
      case 'equipment':
        return <Wrench className="w-3.5 h-3.5" />;
      case 'quarry':
        return <HardHat className="w-3.5 h-3.5" />;
      case 'trader':
        return <Handshake className="w-3.5 h-3.5" />;
      case 'discovery':
        return <Sparkles className="w-3.5 h-3.5" />;
      default:
        return <MapPin className="w-3.5 h-3.5" />;
    }
  };

  const renderBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'Crown':
        return <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case 'Award':
        return <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      default:
        return <HardHat className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Filter Controls */}
      <div className={`p-6 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <Store className="w-6 h-6 text-amber-400" />
            <span>Regional Dealer, Gemshop & Machinery Directory</span>
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Browse verified gemstone dealers, gold exchanges, mining equipment suppliers, and active mineral field discoveries across East Africa.
          </p>
        </div>

        {/* Filters Grid */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search directory..."
              className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none ${
                isDark ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>

          {/* Country Filter */}
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none cursor-pointer ${
              isDark ? 'bg-slate-950 border-slate-800 text-amber-400' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <option value="all">🌍 All Countries</option>
            <option value="Kenya">🇰🇪 Kenya</option>
            <option value="Tanzania">🇹🇿 Tanzania</option>
            <option value="Uganda">🇺🇬 Uganda</option>
            <option value="Ethiopia">🇪🇹 Ethiopia</option>
            <option value="Somalia">🇸🇴 Somalia</option>
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none cursor-pointer ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <option value="all">All Categories</option>
            <option value="shop">🏪 Dealer Shops & Gem Houses</option>
            <option value="equipment">🛠️ Mining Machinery & Tools</option>
            <option value="gemstone">💎 Gemstones</option>
            <option value="mineral">⚒️ Minerals</option>
            <option value="discovery">📸 Live Discoveries</option>
            <option value="trader">🤝 Certified Traders</option>
            <option value="quarry">🏗️ Quarries</option>
          </select>

          {/* County/Region Filter */}
          <select
            value={selectedCounty}
            onChange={(e) => setSelectedCounty(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none cursor-pointer ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <option value="all">All Regions</option>
            {counties.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Prospector Badge System Showcase Banner */}
      <div className={`p-5 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        isDark ? 'bg-slate-900/90 border-amber-500/30' : 'bg-amber-50/80 border-amber-200'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-500 bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-500/30">
              Cadastre Distinction System
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Status & Rank Levels</span>
          </div>
          <h3 className={`text-lg sm:text-xl font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <Crown className="w-5 h-5 text-amber-400" />
            <span>Prospector Badge Verification System</span>
          </h3>
          <p className={`text-xs max-w-2xl ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Directory listings are awarded verified Prospector Badges based on government dealer license tier, AI camera gemstone verification, and active field discovery contributions.
          </p>

          {/* Quick Rank Badges Preview */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-400" /> 👑 Lvl 4: Master Prospector
            </span>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
              <Award className="w-3 h-3 text-emerald-400" /> 🏅 Lvl 3: Veteran Explorer
            </span>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-cyan-400" /> 📜 Lvl 2: Certified Dealer
            </span>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-gradient-to-r from-purple-500/20 to-slate-800/40 text-purple-300 border border-purple-500/30 flex items-center gap-1">
              <HardHat className="w-3 h-3 text-purple-400" /> ⛏️ Lvl 1: Field Scout
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsGuideOpen(true)}
          className="px-4 py-2.5 bg-slate-950 border border-amber-500/40 hover:bg-slate-900 text-amber-400 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shrink-0"
        >
          <Info className="w-4 h-4 text-amber-400" />
          <span>Badge Guide & EXP Rules</span>
        </button>
      </div>

      {/* Header & Filter Controls */}
      <div className={`p-6 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <Store className="w-6 h-6 text-amber-400" />
            <span>Regional Dealer, Gemshop & Machinery Directory</span>
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Browse verified gemstone dealers, gold exchanges, mining equipment suppliers, and active mineral field discoveries across East Africa.
          </p>
        </div>

        {/* Filters Grid */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-52">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search directory..."
              className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none ${
                isDark ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>

          {/* Prospector Badge Level Filter */}
          <select
            value={selectedBadgeLevel}
            onChange={(e) => setSelectedBadgeLevel(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none cursor-pointer ${
              isDark ? 'bg-slate-950 border-amber-500/40 text-amber-400' : 'bg-amber-50 border-amber-300 text-slate-900'
            }`}
          >
            <option value="all">🎖️ All Prospector Badges</option>
            <option value="4">👑 Level 4: Master Prospectors</option>
            <option value="3">🏅 Level 3: Veteran Explorers</option>
            <option value="2">📜 Level 2: Certified Dealers</option>
            <option value="1">⛏️ Level 1: Field Scouts</option>
          </select>

          {/* Country Filter */}
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none cursor-pointer ${
              isDark ? 'bg-slate-950 border-slate-800 text-amber-400' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <option value="all">🌍 All Countries</option>
            <option value="Kenya">🇰🇪 Kenya</option>
            <option value="Tanzania">🇹🇿 Tanzania</option>
            <option value="Uganda">🇺🇬 Uganda</option>
            <option value="Ethiopia">🇪🇹 Ethiopia</option>
            <option value="Somalia">🇸🇴 Somalia</option>
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none cursor-pointer ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <option value="all">All Categories</option>
            <option value="shop">🏪 Dealer Shops & Gem Houses</option>
            <option value="equipment">🛠️ Mining Machinery & Tools</option>
            <option value="gemstone">💎 Gemstones</option>
            <option value="mineral">⚒️ Minerals</option>
            <option value="discovery">📸 Live Discoveries</option>
            <option value="trader">🤝 Certified Traders</option>
            <option value="quarry">🏗️ Quarries</option>
          </select>

          {/* County/Region Filter */}
          <select
            value={selectedCounty}
            onChange={(e) => setSelectedCounty(e.target.value)}
            className={`border rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none cursor-pointer ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <option value="all">All Regions</option>
            {counties.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Grid */}
      {filteredLocations.length === 0 ? (
        <div className={`text-center py-16 border rounded-2xl p-8 ${
          isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-md'
        }`}>
          <Store className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className={`text-lg font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>No entries found</h3>
          <p className="text-xs text-slate-500 mt-1">Try clearing your search query or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLocations.map((item) => {
            const badge = getProspectorBadgeForItem(item);
            return (
              <div
                key={item.id}
                onClick={() => onSelectLocation(item)}
                className={`border hover:border-amber-500/50 ${badge.borderStyle} ${badge.glowStyle} rounded-2xl p-5 shadow-lg hover:shadow-2xl transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                  isDark ? 'bg-slate-900/90' : 'bg-white shadow-md'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Badge Banner Row */}
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/60">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide uppercase border ${badge.badgeStyle}`}>
                      {renderBadgeIcon(badge.iconName)}
                      <span>{badge.shortTag}</span>
                    </div>

                    <div className="text-[10px] font-mono font-bold text-amber-400 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                      {badge.exp} EXP
                    </div>
                  </div>

                  {/* Header Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold uppercase px-2.5 py-1 rounded-full border ${getTypeBadgeStyle(
                        item.type
                      )}`}
                    >
                      {getTypeIcon(item.type)}
                      <span>{item.type}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {item.country && (
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                          isDark ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-800'
                        }`}>
                          {item.country}
                        </span>
                      )}

                      {item.offeringDetails?.cameraVerified && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/40 flex items-center gap-1">
                          <Camera className="w-3 h-3 text-emerald-400" /> Camera AI
                        </span>
                      )}

                      {item.verified && (
                        <span className="text-[10px] bg-amber-500/10 text-amber-400 font-medium px-2 py-0.5 rounded-full border border-amber-500/20 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Location */}
                  <div>
                    <h3 className={`text-lg font-bold group-hover:text-amber-400 transition-colors ${
                      isDark ? 'text-slate-100' : 'text-slate-900'
                    }`}>
                      {item.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{item.county}, {item.country || 'East Africa'}</span>
                    </p>
                  </div>

                  {/* Description */}
                  <p className={`text-xs line-clamp-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    {item.description || 'No detailed description provided.'}
                  </p>

                  {item.products && (
                    <div className="text-[11px] bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2.5 py-1 rounded-lg">
                      <strong>Offerings:</strong> {item.products}
                    </div>
                  )}

                  {/* Prospector Level Perks Pills */}
                  <div className="pt-1 flex flex-wrap gap-1 text-[9px]">
                    {badge.perks.slice(0, 2).map((perk, pIdx) => (
                      <span key={pIdx} className="bg-slate-950/70 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                        • {perk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Info Footer */}
                <div className={`pt-4 mt-4 border-t flex items-center justify-between gap-2 text-xs ${
                  isDark ? 'border-slate-800' : 'border-slate-200'
                }`}>
                  {item.value ? (
                    <div className="text-emerald-400 font-bold">💰 {item.value}</div>
                  ) : item.material ? (
                    <div className="text-purple-400 font-medium">📦 {item.material}</div>
                  ) : (
                    <div className="text-slate-500 italic">Regional listing</div>
                  )}

                  {item.contact && (
                    <div className="text-amber-400/90 font-mono text-[11px] flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>{item.contact}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PROSPECTOR BADGE SYSTEM GUIDE MODAL */}
      {isGuideOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border p-6 space-y-5 shadow-2xl ${
            isDark ? 'bg-slate-950 border-amber-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Crown className="w-6 h-6 text-amber-400" />
                <h3 className="text-xl font-black">Prospector Badge & Rank System</h3>
              </div>

              <button
                onClick={() => setIsGuideOpen(false)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              The Maliasili Mineral Cadastre ranks verified gemstone dealers, gold exchanges, and field explorers using a transparent 4-tier Prospector Status system:
            </p>

            {/* 4 Levels Detail Cards */}
            <div className="space-y-3">
              {[
                {
                  level: 'Level 4: Master Prospector 👑',
                  exp: '600+ EXP Points',
                  style: 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-amber-500/40 text-amber-300',
                  reqs: 'Government Class A/B Dealer License + Camera AI Photo Authentication + High Value Mineral Entry (> $50k).',
                  perks: ['Priority Export Clearance Badge', 'Top Spotlight in Directory', 'Verified Trade Escrow Access'],
                },
                {
                  level: 'Level 3: Veteran Explorer 🏅',
                  exp: '350 - 599 EXP Points',
                  style: 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-300',
                  reqs: 'Camera-verified mineral discovery photos or verified trader listing with complete contact details.',
                  perks: ['AI Camera Authenticated Badge', 'Direct Buyer Messaging', 'Cadastre Map Verified'],
                },
                {
                  level: 'Level 2: Certified Dealer 📜',
                  exp: '150 - 349 EXP Points',
                  style: 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-500/40 text-cyan-300',
                  reqs: 'Registered shop/business with phone verification or equipment supplier registration.',
                  perks: ['Listed in Directory', 'Phone Verification Badge', 'Regional Search Priority'],
                },
                {
                  level: 'Level 1: Field Scout ⛏️',
                  exp: '0 - 149 EXP Points',
                  style: 'bg-gradient-to-r from-purple-500/20 to-slate-800/40 border-purple-500/30 text-purple-300',
                  reqs: 'Newly registered community explorer, basic GPS mineral deposit pin.',
                  perks: ['Community Directory Entry', 'GPS Coordinates Pinning'],
                },
              ].map((tier, idx) => (
                <div key={idx} className={`p-4 rounded-2xl border ${tier.style} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm">{tier.level}</span>
                    <span className="text-[10px] font-mono bg-slate-950/80 px-2 py-0.5 rounded text-white font-bold">{tier.exp}</span>
                  </div>
                  <p className="text-xs text-slate-300"><strong>Requirements:</strong> {tier.reqs}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {tier.perks.map((pk, pIdx) => (
                      <span key={pIdx} className="text-[10px] bg-slate-950/80 px-2 py-0.5 rounded text-amber-300 border border-amber-500/20 font-semibold">
                        ✓ {pk}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* How to Gain EXP Points */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-amber-400 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>How to Earn EXP Points</span>
              </div>
              <ul className="space-y-1 text-slate-300 list-disc list-inside">
                <li><strong>+250 EXP:</strong> Authenticate a gemstone or mineral using Camera AI Photo Identification.</li>
                <li><strong>+300 EXP:</strong> Complete Dealer Verification with Class A/B/C License.</li>
                <li><strong>+150 EXP:</strong> Verify company phone number & physical shop address.</li>
                <li><strong>+100 EXP:</strong> Pin a new GPS mineral deposit or quarry location on the Cadastre map.</li>
              </ul>
            </div>

            <button
              onClick={() => setIsGuideOpen(false)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black rounded-xl text-xs cursor-pointer"
            >
              Close Badge Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
