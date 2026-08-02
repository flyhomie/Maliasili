import React from 'react';
import { X, MapPin, Phone, ShieldCheck, UserCheck, DollarSign, ExternalLink, Share2, Gem, Store, HardHat, Handshake } from 'lucide-react';
import { LocationItem, LocationType } from '../types';

interface DetailModalProps {
  location: LocationItem | null;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({ location, onClose }) => {
  if (!location) return null;

  const getTypeIcon = (type: LocationType) => {
    switch (type) {
      case 'gemstone':
        return <Gem className="w-4 h-4 text-cyan-400" />;
      case 'mineral':
        return <MapPin className="w-4 h-4 text-rose-400" />;
      case 'shop':
        return <Store className="w-4 h-4 text-amber-400" />;
      case 'quarry':
        return <HardHat className="w-4 h-4 text-purple-400" />;
      case 'trader':
        return <Handshake className="w-4 h-4 text-pink-400" />;
      default:
        return <MapPin className="w-4 h-4 text-emerald-400" />;
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: location.name,
        text: `${location.name} in ${location.county} County - Kenya Mineral Intelligence`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl relative space-y-5 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge & Title */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-200">
              {getTypeIcon(location.type)}
              <span>{location.type}</span>
            </span>

            {location.userId ? (
              <span className="text-xs bg-emerald-500/10 text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" /> User Contributed
              </span>
            ) : location.verified ? (
              <span className="text-xs bg-amber-500/10 text-amber-400 font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Cadastre Record
              </span>
            ) : null}
          </div>

          <h2 className="text-2xl font-black text-white">{location.name}</h2>
          <p className="text-sm font-medium text-amber-400 flex items-center gap-1">
            <MapPin className="w-4 h-4 text-amber-500" />
            <span>{location.county} County, Kenya</span>
            <span className="text-xs text-slate-500 font-mono pl-2">
              ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
            </span>
          </p>
        </div>

        {/* Value Box */}
        {location.value && (
          <div className="bg-slate-950 border border-emerald-500/30 p-4 rounded-xl flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Estimated Benchmark Value:</span>
            <span className="text-lg font-black text-emerald-400 font-mono">💰 {location.value}</span>
          </div>
        )}

        {/* Image Preview if photos exist */}
        {location.photos && location.photos.length > 0 && (
          <div className="rounded-xl overflow-hidden border border-slate-800 max-h-56 bg-slate-950">
            <img src={location.photos[0]} alt={location.name} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Description */}
        <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Description & Geological Profile</h4>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {location.description || 'Registered mineral intelligence site record in Kenya.'}
          </p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          {location.shop && (
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Operating Shop / Licensee</span>
              <span className="font-bold text-slate-200">{location.shop}</span>
            </div>
          )}

          {location.contact && (
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Contact Info</span>
              <span className="font-bold text-amber-400 font-mono">{location.contact}</span>
            </div>
          )}

          {location.material && (
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Primary Material</span>
              <span className="font-bold text-slate-200">{location.material}</span>
            </div>
          )}

          {location.userName && (
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Submitted By</span>
              <span className="font-bold text-emerald-400">{location.userName}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          {location.contact && (
            <a
              href={`tel:${location.contact}`}
              className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-2.5 rounded-xl transition-all shadow-lg text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Contact Dealer / Owner</span>
            </a>
          )}

          <button
            onClick={handleShare}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2.5 rounded-xl border border-slate-700 transition-all text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-amber-400" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
};
