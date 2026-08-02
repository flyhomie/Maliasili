import React, { useState, useEffect } from 'react';
import { 
  Route, Plus, MapPin, ArrowRight, ShieldCheck, ShieldAlert, Clock, 
  Check, X, Navigation, Filter, Globe, Sparkles, Building2, ChevronRight 
} from 'lucide-react';
import { TradeRoute, CountryCode } from '../types';
import { getTradeRoutes, addTradeRoute } from '../utils/storage';

interface TradeRouteManagerProps {
  theme?: string;
}

const COUNTRY_FLAGS: Record<CountryCode, string> = {
  Kenya: '🇰🇪',
  Tanzania: '🇹🇿',
  Uganda: '🇺🇬',
  Ethiopia: '🇪🇹',
  Somalia: '🇸🇴',
};

const COMMON_MINERALS = [
  'Refined Gold Bars',
  'Raw Gold Dust',
  'Tanzanite Cut Gems',
  'Tsavorite Green Garnet',
  'Welo Hydrophane Opal',
  'Pigeon Blood Ruby',
  'Copper Concentrates',
  'Titanium Heavy Sands',
  'Industrial Gypsum',
  'Quartz & Amethyst',
  'Blue Sapphire',
  'Coltan / Tantalite',
];

export const TradeRouteManager: React.FC<TradeRouteManagerProps> = () => {
  const [routes, setRoutes] = useState<TradeRoute[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Form state for adding new route
  const [originName, setOriginName] = useState<string>('');
  const [originCountry, setOriginCountry] = useState<CountryCode>('Kenya');
  const [destinationName, setDestinationName] = useState<string>('');
  const [destinationCountry, setDestinationCountry] = useState<CountryCode>('Kenya');
  const [commodity, setCommodity] = useState<string>('Refined Gold Bars');
  const [customCommodity, setCustomCommodity] = useState<string>('');
  const [estimatedTime, setEstimatedTime] = useState<string>('4.5 Hours');
  const [securityLevel, setSecurityLevel] = useState<'High' | 'Medium' | 'Standard'>('High');
  const [status, setStatus] = useState<'Active' | 'Pending' | 'Restricted'>('Active');
  const [selectedTransit, setSelectedTransit] = useState<CountryCode[]>(['Kenya']);

  useEffect(() => {
    setRoutes(getTradeRoutes());
  }, []);

  const handleToggleTransit = (c: CountryCode) => {
    if (selectedTransit.includes(c)) {
      if (selectedTransit.length > 1) {
        setSelectedTransit(selectedTransit.filter((item) => item !== c));
      }
    } else {
      setSelectedTransit([...selectedTransit, c]);
    }
  };

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedMineral = commodity === 'Other' ? customCommodity : commodity;

    const newRoute: TradeRoute = {
      id: `tr_${Date.now()}`,
      origin: `${originName} (${originCountry})`,
      destination: `${destinationName} (${destinationCountry})`,
      commodity: selectedMineral || 'Precious Mineral',
      status,
      estimatedTime,
      securityLevel,
      transitCountries: selectedTransit.length > 0 ? selectedTransit : [originCountry, destinationCountry],
    };

    const updated = addTradeRoute(newRoute);
    setRoutes(updated);
    setIsAddModalOpen(false);

    // Reset Form
    setOriginName('');
    setDestinationName('');
    setCustomCommodity('');

    setSuccessMsg(`New trade route for ${selectedMineral} across ${selectedTransit.join(', ')} added successfully!`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Filter routes by country
  const filteredRoutes = routes.filter((r) => {
    if (selectedCountry === 'All') return true;
    const lower = selectedCountry.toLowerCase();
    const inOrigin = r.origin.toLowerCase().includes(lower);
    const inDest = r.destination.toLowerCase().includes(lower);
    const inTransit = r.transitCountries?.some((tc) => tc.toLowerCase() === lower);
    return inOrigin || inDest || inTransit;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-2">
            <Route className="w-3.5 h-3.5" />
            <span>Cross-Border Supply Chain Corridors</span>
          </div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <span>East Africa Mineral Trade Routes</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Map out and monitor mineral transit corridors connecting mines to export hubs across Kenya, Ethiopia, Uganda, Tanzania, and Somalia.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Regional Trade Route</span>
        </button>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-400 flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Country Filter Chips */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-amber-500" />
          <span>Filter Corridors by Country</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {['All', 'Kenya', 'Tanzania', 'Uganda', 'Ethiopia', 'Somalia'].map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCountry(c)}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 border ${
                selectedCountry === c
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              <span>{c === 'All' ? '🌍' : COUNTRY_FLAGS[c as CountryCode]}</span>
              <span>{c}</span>
              <span className="text-[10px] opacity-70">
                ({c === 'All' ? routes.length : routes.filter((r) => r.origin.includes(c) || r.destination.includes(c) || r.transitCountries?.includes(c as CountryCode)).length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Trade Route Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRoutes.map((route) => {
          const isHighSecurity = route.securityLevel === 'High';
          return (
            <div
              key={route.id}
              className="bg-slate-950 border border-slate-800/90 hover:border-amber-500/40 p-4 rounded-xl space-y-3.5 transition-all shadow-lg relative group"
            >
              {/* Card Top Header */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-bold">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>{route.commodity}</span>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    route.status === 'Active'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : route.status === 'Restricted'
                      ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {route.status}
                </span>
              </div>

              {/* Origin -> Destination Visual Flow */}
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-xs font-semibold text-slate-200">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Origin Facility</div>
                    <div className="font-bold text-slate-100">{route.origin}</div>
                  </div>
                </div>

                {/* Connecting Line */}
                <div className="pl-2 flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                  <div className="w-0.5 h-4 bg-amber-500/40 ml-1.5"></div>
                  <ChevronRight className="w-3 h-3 text-amber-500 animate-pulse" />
                  <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-amber-300">
                    Est: {route.estimatedTime}
                  </span>
                </div>

                <div className="flex items-start gap-2 text-xs font-semibold text-slate-200">
                  <Building2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Destination Export Hub</div>
                    <div className="font-bold text-slate-100">{route.destination}</div>
                  </div>
                </div>
              </div>

              {/* Transit & Security Badges */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <div className="flex items-center gap-1">
                  {isHighSecurity ? (
                    <span className="text-amber-400 flex items-center gap-1 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> High Security
                    </span>
                  ) : (
                    <span className="text-slate-400 flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-slate-500" /> {route.securityLevel}
                    </span>
                  )}
                </div>

                {/* Transit Flags */}
                {route.transitCountries && route.transitCountries.length > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-500 font-sans">Transit:</span>
                    <span className="text-xs">
                      {route.transitCountries.map((tc) => COUNTRY_FLAGS[tc as CountryCode] || tc).join(' ')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for Adding New Regional Trade Route */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-xl rounded-2xl p-5 sm:p-6 shadow-2xl relative space-y-5 my-6 max-h-[90vh] overflow-y-auto">
            
            {/* Close Button */}
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
                <Route className="w-3.5 h-3.5" />
                <span>Register Cross-Border Corridor</span>
              </div>
              <h3 className="text-xl font-black text-white">Add Regional Mineral Trade Route</h3>
              <p className="text-xs text-slate-400 mt-1">
                Establish a new transport corridor for mineral movement between mines, processing centers, and export gateways in East Africa.
              </p>
            </div>

            <form onSubmit={handleAddRoute} className="space-y-4">
              {/* Mineral / Commodity Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
                  Specific Mineral / Commodity *
                </label>
                <select
                  value={commodity}
                  onChange={(e) => setCommodity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none"
                >
                  {COMMON_MINERALS.map((min) => (
                    <option key={min} value={min}>
                      {min}
                    </option>
                  ))}
                  <option value="Other">Custom / Other Mineral</option>
                </select>

                {commodity === 'Other' && (
                  <input
                    type="text"
                    required
                    value={customCommodity}
                    onChange={(e) => setCustomCommodity(e.target.value)}
                    placeholder="Enter custom mineral (e.g. Rare Earth Magnet, Coltan)"
                    className="mt-2 w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
                  />
                )}
              </div>

              {/* Origin Section */}
              <div className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
                <div className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>1. Origin Facility / Mine Location</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Origin Country *</label>
                    <select
                      value={originCountry}
                      onChange={(e) => setOriginCountry(e.target.value as CountryCode)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white"
                    >
                      {(['Kenya', 'Tanzania', 'Uganda', 'Ethiopia', 'Somalia'] as CountryCode[]).map((c) => (
                        <option key={c} value={c}>
                          {COUNTRY_FLAGS[c]} {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Origin Name / Hub *</label>
                    <input
                      type="text"
                      required
                      value={originName}
                      onChange={(e) => setOriginName(e.target.value)}
                      placeholder="e.g. Migori Gold Mine or Welo Opal Deposit"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* Destination Section */}
              <div className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
                <div className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>2. Destination Export Hub / Refinery</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Destination Country *</label>
                    <select
                      value={destinationCountry}
                      onChange={(e) => setDestinationCountry(e.target.value as CountryCode)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white"
                    >
                      {(['Kenya', 'Tanzania', 'Uganda', 'Ethiopia', 'Somalia'] as CountryCode[]).map((c) => (
                        <option key={c} value={c}>
                          {COUNTRY_FLAGS[c]} {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Destination Name *</label>
                    <input
                      type="text"
                      required
                      value={destinationName}
                      onChange={(e) => setDestinationName(e.target.value)}
                      placeholder="e.g. JKIA Cargo Terminal or Berbera Port"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* Route Parameters (Transit Time, Security, Status) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Est. Transit Time *</label>
                  <input
                    type="text"
                    required
                    value={estimatedTime}
                    onChange={(e) => setEstimatedTime(e.target.value)}
                    placeholder="e.g. 5 Hours or 2 Days"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Security Level</label>
                  <select
                    value={securityLevel}
                    onChange={(e) => setSecurityLevel(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="High">High Security (Escort)</option>
                    <option value="Medium">Medium Security</option>
                    <option value="Standard">Standard Security</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Corridor Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Active">Active Corridor</option>
                    <option value="Pending">Pending Clearance</option>
                    <option value="Restricted">Restricted / Risk Zone</option>
                  </select>
                </div>
              </div>

              {/* Transit Countries Checkboxes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Transit Nations Involved in Corridor
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Kenya', 'Tanzania', 'Uganda', 'Ethiopia', 'Somalia'] as CountryCode[]).map((c) => {
                    const isChecked = selectedTransit.includes(c);
                    return (
                      <button
                        type="button"
                        key={c}
                        onClick={() => handleToggleTransit(c)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                          isChecked
                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        <span>{COUNTRY_FLAGS[c]}</span>
                        <span>{c}</span>
                        {isChecked && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-lg transition-all active:scale-95 cursor-pointer"
                >
                  Save & Publish Trade Route
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
