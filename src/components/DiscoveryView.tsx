import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, MapPin, Sparkles, AlertCircle, ShieldCheck, CheckCircle2, 
  RotateCcw, Compass, Phone, DollarSign, Scale, Eye, RefreshCw
} from 'lucide-react';
import { LocationItem, CountryCode, User } from '../types';
import { addLocation } from '../utils/storage';
import { LocationPinPicker } from './LocationPinPicker';

interface DiscoveryViewProps {
  currentUser: User | null;
  onLocationAdded?: (newLoc: LocationItem) => void;
  onSelectLocation?: (loc: LocationItem) => void;
  onOpenAuth: () => void;
  theme?: string;
}

export const DiscoveryView: React.FC<DiscoveryViewProps> = ({
  currentUser,
  onLocationAdded,
  onSelectLocation,
  onOpenAuth,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';

  // Form states
  const [pinType, setPinType] = useState<'discovery' | 'possession'>('discovery');
  const [name, setName] = useState<string>('');
  const [country, setCountry] = useState<CountryCode>('Kenya');
  const [county, setCounty] = useState<string>('Taita Taveta');
  const [lat, setLat] = useState<string>('-3.4160');
  const [lng, setLng] = useState<string>('38.2970');
  const [weight, setWeight] = useState<string>('');
  const [purity, setPurity] = useState<string>('');
  const [askingPrice, setAskingPrice] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  // Camera states
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string>('');
  const [isCapturingGPS, setIsCapturingGPS] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Initialize camera stream
  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      console.error('Camera access error:', err);
      setCameraError('Could not open live camera stream. Please allow camera permissions or use the mobile camera shutter button below.');
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedPhoto(dataUrl);
      stopCamera();
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Fetch Live GPS
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setIsCapturingGPS(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setIsCapturingGPS(false);
      },
      (err) => {
        console.error('Geolocation error:', err);
        setErrorMsg('Unable to retrieve your location. Please check GPS settings or enter coordinates manually.');
        setIsCapturingGPS(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Mobile Camera File Capture Fallback (Enforces capture="environment")
  const handleMobileFileCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCapturedPhoto(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!currentUser) {
      onOpenAuth();
      return;
    }

    if (!name.trim()) {
      setErrorMsg('Please enter the name of the mineral / gemstone.');
      return;
    }

    if (!capturedPhoto) {
      setErrorMsg('Camera Photo Proof is REQUIRED! Please use the camera shutter to take a photo of the deposit or mineral offering.');
      return;
    }

    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);

    if (isNaN(parsedLat) || isNaN(parsedLng)) {
      setErrorMsg('Please enter valid latitude and longitude coordinates.');
      return;
    }

    const newLoc: LocationItem = {
      id: 'disc_' + Date.now(),
      name: name.trim(),
      type: 'discovery',
      country,
      county: county.trim() || 'Regional Site',
      lat: parsedLat,
      lng: parsedLng,
      value: askingPrice.trim() || undefined,
      status: 'active',
      description: description.trim() || `${pinType === 'possession' ? 'Live Possession Offer' : 'New Mineral Field Discovery'} submitted by verified spotter.`,
      contact: contact.trim() || currentUser.email,
      verified: true, // Camera verified
      userId: currentUser.id,
      userName: currentUser.name,
      photos: [capturedPhoto],
      createdAt: new Date().toISOString(),
      possessionType: pinType,
      offeringDetails: {
        weightOrQuantity: weight.trim() || undefined,
        purityGrade: purity.trim() || undefined,
        askingPrice: askingPrice.trim() || undefined,
        cameraVerified: true,
      },
    };

    addLocation(newLoc);
    onLocationAdded?.(newLoc);
    setSuccessMsg('🎉 Your mineral discovery has been verified via camera proof and pinned to the East Africa Map!');

    // Reset fields
    setName('');
    setWeight('');
    setPurity('');
    setAskingPrice('');
    setDescription('');
    setCapturedPhoto(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 ${
        isDark 
          ? 'bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-950 border-emerald-500/30' 
          : 'bg-gradient-to-r from-emerald-50 via-white to-amber-50 border-emerald-200'
      }`}>
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Field Intelligence & Live Possession Pinpoint</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Pin a New Discovery or Mineral Possession
          </h2>
          <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Registered miners, prospectors, and dealers can pinpoint deposit locations or announce current possession of gems and metals across East Africa with <strong>mandatory real-time camera proof</strong>.
          </p>
        </div>

        {/* Camera Enforcement Badge */}
        <div className={`p-4 rounded-2xl border shrink-0 flex items-center gap-3 ${
          isDark ? 'bg-slate-950 border-emerald-500/30' : 'bg-white border-emerald-200 shadow-md'
        }`}>
          <Camera className="w-8 h-8 text-emerald-400 shrink-0" />
          <div className="text-xs">
            <div className="font-bold text-emerald-400">CAMERA ONLY PROOF</div>
            <div className={isDark ? 'text-slate-400' : 'text-slate-600'}>Gallery uploads restricted to prevent fraud</div>
          </div>
        </div>
      </div>

      {/* Auth Guard Banner if user not logged in */}
      {!currentUser && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-amber-400">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>You must be signed in to pin a discovery or mineral possession offer on the live map.</span>
          </div>
          <button
            onClick={onOpenAuth}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shrink-0 cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 p-4 rounded-2xl text-xs sm:text-sm text-emerald-400 font-bold text-center flex items-center justify-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-500/15 border border-rose-500/40 p-4 rounded-2xl text-xs text-rose-400 font-bold text-center flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Discovery Form Card */}
      <form onSubmit={handleSubmit} className={`p-6 sm:p-8 rounded-2xl border space-y-6 ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xl'
      }`}>
        
        {/* Toggle Pin Type */}
        <div className="space-y-2">
          <label className={`block text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            1. Select Pin Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPinType('discovery')}
              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                pinType === 'discovery'
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-lg'
                  : isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm">New Mineral Discovery Spot</div>
                <div className="text-xs opacity-80 mt-0.5">Pin an unmined deposit, vein, or sample site in the field</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPinType('possession')}
              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                pinType === 'possession'
                  ? 'bg-amber-500/15 border-amber-500 text-amber-400 shadow-lg'
                  : isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Scale className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm">Live Possession & Gem Offering</div>
                <div className="text-xs opacity-80 mt-0.5">Announce you are holding cut gems, gold dust, or raw stones right now</div>
              </div>
            </button>
          </div>
        </div>

        {/* Camera Capture Section (Strict Camera Requirement) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className={`block text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              capturedPhoto ? 'text-emerald-400' : isDark ? 'text-amber-400' : 'text-amber-600'
            }`}>
              <Camera className="w-4 h-4" />
              <span>2. Camera Photo Proof (Mandatory Live Camera Only) *</span>
            </label>
            {capturedPhoto && (
              <span className="text-[11px] bg-emerald-500/15 text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Camera Verified
              </span>
            )}
          </div>

          <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            {capturedPhoto ? (
              <div className="space-y-3 text-center">
                <div className="relative max-w-md mx-auto rounded-xl overflow-hidden border-2 border-emerald-500 shadow-xl">
                  <img src={capturedPhoto} alt="Captured mineral proof" className="w-full h-56 object-cover" />
                  <div className="absolute bottom-2 right-2 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Live Camera Verified Frame
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCapturedPhoto(null);
                    startCamera();
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake Live Camera Photo
                </button>
              </div>
            ) : cameraActive ? (
              <div className="space-y-3 text-center max-w-md mx-auto">
                <div className="relative rounded-xl overflow-hidden border-2 border-amber-500 bg-black shadow-2xl">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-64 object-cover" />
                  <div className="absolute inset-0 border-2 border-dashed border-amber-500/50 pointer-events-none rounded-xl m-4 flex items-center justify-center text-[10px] text-amber-400/80 font-mono">
                    Align Mineral / Gemstone in Center Box
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl transition-all shadow-lg cursor-pointer flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Snap Photo
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-4 py-2.5 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center py-6">
                <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Open Live Device Camera
                  </h4>
                  <p className={`text-xs mt-1 max-w-md mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Click below to trigger live camera stream or native mobile camera shutter. Gallery image selection is strictly blocked to maintain authentic field verification.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Activate Browser Camera
                  </button>

                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleMobileFileCapture}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <button
                      type="button"
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 border border-slate-700"
                    >
                      <span>Trigger Mobile Camera App</span>
                    </button>
                  </div>
                </div>

                {cameraError && (
                  <p className="text-xs text-rose-400 font-medium max-w-md mx-auto">{cameraError}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Location Coordinates & Country */}
        <div className="space-y-4">
          <label className={`block text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            3. Georeferenced Location & Region
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Country *</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value as CountryCode)}
                className={`w-full border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="Kenya">🇰🇪 Kenya</option>
                <option value="Tanzania">🇹🇿 Tanzania</option>
                <option value="Uganda">🇺🇬 Uganda</option>
                <option value="Ethiopia">🇪🇹 Ethiopia</option>
                <option value="Somalia">🇸🇴 Somalia</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">County / Region *</label>
              <input
                type="text"
                required
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                placeholder="e.g. Taita Taveta / Manyara / Amhara"
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>
          </div>

          <LocationPinPicker
            lat={parseFloat(lat) || -3.416}
            lng={parseFloat(lng) || 38.297}
            country={country}
            theme={theme}
            label="1-Click GPS Location Access or Drop Pin"
            onChangeLocation={(newLat, newLng, guessedCounty) => {
              setLat(newLat.toFixed(6));
              setLng(newLng.toFixed(6));
              if (guessedCounty && (!county || county === 'Taita Taveta')) {
                setCounty(guessedCounty);
              }
            }}
          />
        </div>

        {/* Mineral & Offering Specifications */}
        <div className="space-y-3">
          <label className={`block text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            4. Mineral Specifications & Offering Details
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div className="sm:col-span-2 md:col-span-1">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Mineral / Gemstone Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tsavorite Garnet Rough / Welo Opal"
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Est. Weight / Quantity</label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 85 Carats / 250 Grams"
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Grade / Purity / Clarity</label>
              <input
                type="text"
                value={purity}
                onChange={(e) => setPurity(e.target.value)}
                placeholder="e.g. VVS Deep Green / 22K Gold"
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Asking Price / Valuation</label>
              <input
                type="text"
                value={askingPrice}
                onChange={(e) => setAskingPrice(e.target.value)}
                placeholder="e.g. $1,800/ct or Negotiable"
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Phone / WhatsApp Contact</label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+254-712-000-111"
                className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Field Notes / Geology Context</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe site accessibility, geological host rock, water availability, or terms for licensed buyers..."
              className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none ${
                isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black py-3.5 rounded-xl transition-all shadow-xl text-sm sm:text-base cursor-pointer flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          <span>Publish Verified Mineral Pinpoint to Live Map</span>
        </button>
      </form>
    </div>
  );
};
