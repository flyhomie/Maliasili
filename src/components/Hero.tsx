import React from 'react';
import { 
  Compass, UserPlus, Gem, Store, HardHat, TrendingUp, Sparkles, Bot, 
  Camera, MapPin, Scale, ChevronRight, ShieldCheck, Flame, Globe, ArrowUpRight
} from 'lucide-react';
import { User } from '../types';

interface HeroProps {
  onExploreMap: () => void;
  onOpenAuth: () => void;
  onOpenAi: () => void;
  onOpenAddLocation?: () => void;
  onOpenDiscovery?: () => void;
  onOpenTrade?: () => void;
  currentUser: User | null;
  totalLocations: number;
  shopsCount: number;
  quarriesCount: number;
}

export const Hero: React.FC<HeroProps> = ({
  onExploreMap,
  onOpenAuth,
  onOpenAi,
  onOpenAddLocation,
  onOpenDiscovery,
  onOpenTrade,
  currentUser,
  totalLocations,
  shopsCount,
  quarriesCount,
}) => {
  const safariCorridors = [
    {
      id: 'tsavorite',
      title: 'The Great Tsavorite & Ruby Safari',
      region: 'Taita Taveta & Kasigau Belt, Kenya',
      country: '🇰🇪 Kenya',
      badge: 'Green Garnet & Ruby',
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
      description: 'World-famous Tsavorite green garnet and pigeon-blood ruby deposits spanning the bushland of Voi & Mgama Ridge.',
    },
    {
      id: 'tanzanite',
      title: 'Merelani Tanzanite Reserve',
      region: 'Kilimanjaro Foothills, Manyara',
      country: '🇹🇿 Tanzania',
      badge: 'Exclusive Tanzanite',
      color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-400',
      description: 'The world’s only commercial source of trichroic blue-violet Tanzanite gems, located beneath Mount Kilimanjaro.',
    },
    {
      id: 'welo',
      title: 'Welo Hydrophane Opal Expedition',
      region: 'Amhara Highlands, Semien Wollo',
      country: '🇪🇹 Ethiopia',
      badge: 'Precious Fire Opal',
      color: 'from-pink-500/20 to-purple-500/10 border-pink-500/30 text-pink-400',
      description: 'Volcanic ignimbrite plateau hosting brilliant neon play-of-color hydrophane opals in high-altitude deposits.',
    },
    {
      id: 'karamoja',
      title: 'Karamoja Gold & Coltan Corridor',
      region: 'Northeastern Uganda Borderlands',
      country: '🇺🇬 Uganda',
      badge: 'Alluvial Gold & Coltan',
      color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-400',
      description: 'Expansive alluvial riverbeds and quartz vein gold discoveries spanning the Moroto and Kotido regions.',
    },
  ];

  return (
    <div className="relative overflow-hidden bg-slate-950 border-b border-amber-500/20 text-slate-100 py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
      
      {/* Ambient Radial Background Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-teal-500/15 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-6xl mx-auto space-y-10">
        
        {/* Safari Hero Main Content Header */}
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          
          {/* Top Safari Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-amber-500/40 text-amber-400 text-xs sm:text-sm font-bold shadow-xl backdrop-blur-md">
            <span className="text-base">🦁</span>
            <span>MALIASILI MINERAL & GEMSTONE SAFARI CADASTRE</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-1" />
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.15]">
            East Africa's Premier{' '}
            <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent">
              Gemstone
            </span>{' '}
            &{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Mineral Safari
            </span>{' '}
            Expedition
          </h1>

          {/* Subtitle */}
          <p className="max-w-3xl mx-auto text-sm sm:text-lg text-slate-300 leading-relaxed font-normal">
            Journey across legendary gem fields, licensed trading posts, and artisan mining corridors in Kenya, Tanzania, Uganda, Ethiopia & Somalia. Map GPS cadastre coordinates, verify licensed dealers, and submit real-time field discoveries.
          </p>

          {/* Safari Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-3">
            <button
              onClick={onExploreMap}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black px-6 py-3.5 rounded-2xl shadow-xl shadow-amber-500/25 transition-all active:scale-95 text-xs sm:text-sm cursor-pointer"
            >
              <Compass className="w-5 h-5" />
              <span>Launch Safari Map</span>
            </button>

            {onOpenDiscovery && (
              <button
                onClick={onOpenDiscovery}
                className="flex items-center gap-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold px-5 py-3.5 rounded-2xl border border-emerald-500/40 shadow-xl shadow-emerald-500/10 transition-all active:scale-95 text-xs sm:text-sm cursor-pointer"
              >
                <Camera className="w-5 h-5 text-emerald-400" />
                <span>Discover & Identify Gems</span>
              </button>
            )}

            {onOpenAddLocation && (
              <button
                onClick={onOpenAddLocation}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold px-5 py-3.5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all active:scale-95 text-xs sm:text-sm cursor-pointer"
              >
                <MapPin className="w-5 h-5 text-amber-400" />
                <span>Pin GPS Location</span>
              </button>
            )}

            {!currentUser && (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-amber-300 font-bold px-5 py-3.5 rounded-2xl border border-amber-500/30 transition-all active:scale-95 text-xs sm:text-sm cursor-pointer"
              >
                <UserPlus className="w-5 h-5 text-amber-400" />
                <span>Sign In / Register</span>
              </button>
            )}
          </div>

        </div>

        {/* Safari Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto pt-2">
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg group hover:border-amber-500/40 transition-all">
            <div className="flex items-center gap-1.5 text-amber-400 mb-1">
              <Gem className="w-5 h-5" />
              <span className="text-2xl sm:text-3xl font-black text-white">{totalLocations}</span>
            </div>
            <span className="text-xs text-slate-400 font-bold">Mapped Deposits & Sites</span>
          </div>

          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg group hover:border-amber-500/40 transition-all">
            <div className="flex items-center gap-1.5 text-teal-400 mb-1">
              <Store className="w-5 h-5" />
              <span className="text-2xl sm:text-3xl font-black text-white">{shopsCount}</span>
            </div>
            <span className="text-xs text-slate-400 font-bold">Licensed Buyer Hubs</span>
          </div>

          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg group hover:border-amber-500/40 transition-all">
            <div className="flex items-center gap-1.5 text-purple-400 mb-1">
              <HardHat className="w-5 h-5" />
              <span className="text-2xl sm:text-3xl font-black text-white">{quarriesCount}</span>
            </div>
            <span className="text-xs text-slate-400 font-bold">Active Quarries</span>
          </div>

          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg group hover:border-amber-500/40 transition-all">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <TrendingUp className="w-5 h-5" />
              <span className="text-2xl sm:text-3xl font-black text-white">$2.4B+</span>
            </div>
            <span className="text-xs text-slate-400 font-bold">Cadastre Gem Valuation</span>
          </div>
        </div>

        {/* Featured Safari Expedition Corridors Cards */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-extrabold text-white">East African Safari Expedition Corridors</h3>
            </div>

            {onOpenTrade && (
              <button
                onClick={onOpenTrade}
                className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>View Trade Corridors</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {safariCorridors.map((corridor) => (
              <div
                key={corridor.id}
                onClick={onExploreMap}
                className={`bg-slate-900/90 border p-4 rounded-2xl shadow-xl space-y-3 cursor-pointer group hover:scale-[1.02] transition-all bg-gradient-to-b ${corridor.color}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-200">
                    {corridor.country}
                  </span>
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                    {corridor.badge}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-black text-white group-hover:text-amber-300 transition-colors flex items-center justify-between">
                    <span>{corridor.title}</span>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
                  </h4>
                  <p className="text-[11px] font-semibold text-amber-400/90 mt-0.5">{corridor.region}</p>
                </div>

                <p className="text-xs text-slate-300/90 leading-relaxed">
                  {corridor.description}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
