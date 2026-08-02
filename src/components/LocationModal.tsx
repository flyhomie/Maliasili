import React, { useState, useEffect } from 'react';
import { X, MapPin, Plus, Camera, Upload, AlertCircle } from 'lucide-react';
import { LocationItem, LocationType, User, CountryCode } from '../types';
import { LocationPinPicker } from './LocationPinPicker';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLat?: number;
  initialLng?: number;
  currentUser: User | null;
  onSuccess: (newLoc: LocationItem) => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  initialLat,
  initialLng,
  currentUser,
  onSuccess,
}) => {
  const [name, setName] = useState<string>('');
  const [type, setType] = useState<LocationType>('gemstone');
  const [country, setCountry] = useState<CountryCode>('Kenya');
  const [county, setCounty] = useState<string>('Taita Taveta');
  const [lat, setLat] = useState<string>('');
  const [lng, setLng] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [value, setValue] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (initialLat !== undefined && initialLng !== undefined) {
      setLat(initialLat.toFixed(6));
      setLng(initialLng.toFixed(6));
    } else {
      setLat('-3.4160');
      setLng('38.2970');
    }
  }, [initialLat, initialLng, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!currentUser) {
      setErrorMsg('You must be signed in to contribute a location.');
      return;
    }

    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);

    if (!name.trim() || !county.trim() || isNaN(parsedLat) || isNaN(parsedLng)) {
      setErrorMsg('Please fill in required fields: Name, County, and valid Coordinates.');
      return;
    }

    const processAndSave = (photoDataUrls: string[]) => {
      const newLoc: LocationItem = {
        id: 'u_' + Date.now(),
        name: name.trim(),
        type,
        country,
        county: county.trim(),
        lat: parsedLat,
        lng: parsedLng,
        description: description.trim() || 'User contributed mineral intelligence location.',
        value: value.trim() || undefined,
        contact: contact.trim() || currentUser.email,
        userId: currentUser.id,
        userName: currentUser.name,
        photos: photoDataUrls,
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      onSuccess(newLoc);
      onClose();
    };

    if (photos.length > 0) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        processAndSave([dataUrl]);
      };
      reader.readAsDataURL(photos[0]);
    } else {
      processAndSave([]);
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

        {/* Title */}
        <div className="text-center space-y-1">
          <h2 className="text-xl font-bold text-white flex items-center justify-center gap-2">
            <MapPin className="w-6 h-6 text-emerald-400" />
            <span>Contribute New Location</span>
          </h2>
          <p className="text-xs text-slate-400">
            Submit a deposit, quarry, dealer shop, or trading site to the Kenya Mineral Map.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl text-xs text-rose-400 font-medium text-center flex items-center gap-2 justify-center">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Site / Location Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mwatate Sapphire Vein #2"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category / Type *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as LocationType)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="gemstone">💎 Gemstone Deposit</option>
                <option value="mineral">⚒️ Mineral Deposit</option>
                <option value="shop">🏪 Licensed Shop</option>
                <option value="quarry">🏗️ Active Quarry</option>
                <option value="trader">🤝 Certified Trader</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">County *</label>
              <input
                type="text"
                required
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                placeholder="e.g. Taita Taveta"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Interactive Map Pin Dropper & 1-Click GPS */}
          <LocationPinPicker
            lat={parseFloat(lat) || -3.416}
            lng={parseFloat(lng) || 38.297}
            country={country}
            label="Location Access & Pin Dropper"
            onChangeLocation={(newLat, newLng, guessedCounty) => {
              setLat(newLat.toFixed(6));
              setLng(newLng.toFixed(6));
              if (guessedCounty && (!county || county === 'Taita Taveta')) {
                setCounty(guessedCounty);
              }
            }}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Est. Value / Price</label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="e.g. $1,800/ct"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone/Email</label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+254-700-000-000"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe geology, mineral grade, accessibility, or trading terms..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>

          {/* Photos Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Site / Mineral Photo (Optional)</label>
            <div className="relative border border-dashed border-slate-700 hover:border-amber-500/50 bg-slate-950 rounded-xl p-3 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotos(Array.from(e.target.files || []))}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <Camera className="w-4 h-4 text-emerald-400" />
                <span>{photos.length > 0 ? photos[0].name : 'Click to attach photo'}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold py-2.5 rounded-xl transition-all shadow-lg text-sm cursor-pointer flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Location to Map</span>
          </button>
        </form>
      </div>
    </div>
  );
};
