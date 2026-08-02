import React, { useState, useRef } from 'react';
import { X, Award, FileText, Camera, Upload, ShieldCheck, CheckCircle, Wrench, Building, Store, MapPin } from 'lucide-react';
import { User, DealerRequest, CountryCode } from '../types';
import { addDealerRequest, getUsers, saveUsers, setCurrentUser } from '../utils/storage';
import { LocationPinPicker } from './LocationPinPicker';

interface DealerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onSuccess: (updatedUser: User) => void;
}

export const DealerModal: React.FC<DealerModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSuccess,
}) => {
  const [business, setBusiness] = useState<string>('');
  const [reg, setReg] = useState<string>('');
  const [country, setCountry] = useState<CountryCode>('Kenya');
  const [category, setCategory] = useState<'Gemstone Dealer' | 'Gold & Bullion Buyer' | 'Mining Equipment Supplier' | 'Lapidary & Assay Lab'>('Gemstone Dealer');
  const [dealerLat, setDealerLat] = useState<number>(-3.416);
  const [dealerLng, setDealerLng] = useState<number>(38.297);
  
  const [idFile, setIdFile] = useState<File | null>(null);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [faceFile, setFaceFile] = useState<File | null>(null);
  const [capturedSelfie, setCapturedSelfie] = useState<string | null>(null);
  
  const [showLiveCamera, setShowLiveCamera] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  if (!isOpen || !currentUser) return null;

  const startSelfieCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setShowLiveCamera(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error('Selfie camera error:', err);
    }
  };

  const snapSelfie = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedSelfie(dataUrl);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      setShowLiveCamera(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!business.trim() || !reg.trim()) {
      setErrorMsg('Please enter your business name and registration / TIN number.');
      return;
    }

    if (!idFile) {
      setErrorMsg('Please upload your National ID / Passport photo.');
      return;
    }

    if (!capturedSelfie && !faceFile) {
      setErrorMsg('Please take or upload your selfie face verification scan.');
      return;
    }

    setIsSubmitting(true);

    const readerId = new FileReader();
    const readerLicense = new FileReader();
    const readerFace = new FileReader();

    const processAndSaveDealer = (idImg: string, licImg: string | undefined, faceImg: string) => {
      const dealerReq: DealerRequest = {
        id: 'req_' + Date.now(),
        userId: currentUser.id,
        business: business.trim(),
        reg: reg.trim(),
        country,
        category,
        idImage: idImg,
        licenseImage: licImg,
        faceImage: faceImg,
        status: 'approved',
        submitted: new Date().toISOString(),
      };

      addDealerRequest(dealerReq);

      const users = getUsers();
      const idx = users.findIndex((u) => u.id === currentUser.id);
      const updatedUser: User = {
        ...currentUser,
        country,
        role: 'dealer',
        dealerVerified: true,
        dealerInfo: {
          business: business.trim(),
          reg: reg.trim(),
          country,
          category,
          status: 'approved',
        },
      };

      if (idx > -1) {
        users[idx] = updatedUser;
        saveUsers(users);
      }

      setCurrentUser(updatedUser);
      onSuccess(updatedUser);
      setIsSubmitting(false);
      onClose();
    };

    readerId.onload = (eId) => {
      const idImg = eId.target?.result as string;

      const finishWithFace = (licImg?: string) => {
        if (capturedSelfie) {
          processAndSaveDealer(idImg, licImg, capturedSelfie);
        } else if (faceFile) {
          readerFace.onload = (eFace) => {
            processAndSaveDealer(idImg, licImg, eFace.target?.result as string);
          };
          readerFace.readAsDataURL(faceFile);
        }
      };

      if (licenseFile) {
        readerLicense.onload = (eLic) => {
          finishWithFace(eLic.target?.result as string);
        };
        readerLicense.readAsDataURL(licenseFile);
      } else {
        finishWithFace();
      }
    };

    readerId.readAsDataURL(idFile);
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
            <Award className="w-6 h-6 text-amber-400" />
            <span>Dealer & Equipment Supplier Registration</span>
          </h2>
          <p className="text-xs text-slate-400">
            Register as a licensed gemstone dealer, gold buyer, or mining machinery/equipment supplier across East Africa.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl text-xs text-rose-400 font-medium text-center">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Country *</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value as CountryCode)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none cursor-pointer font-bold"
              >
                <option value="Kenya">🇰🇪 Kenya</option>
                <option value="Tanzania">🇹🇿 Tanzania</option>
                <option value="Uganda">🇺🇬 Uganda</option>
                <option value="Ethiopia">🇪🇹 Ethiopia</option>
                <option value="Somalia">🇸🇴 Somalia</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Business Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="Gemstone Dealer">💎 Gemstone Dealer / Showroom</option>
                <option value="Gold & Bullion Buyer">🪙 Gold & Bullion Buyer</option>
                <option value="Mining Equipment Supplier">🛠️ Mining Machinery & Equipment</option>
                <option value="Lapidary & Assay Lab">🔬 Lapidary & Assay Lab</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Business / Trade Name *</label>
            <input
              type="text"
              required
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              placeholder="e.g. Arusha Tanzanite Exporters / Mantrac Mining Equipment"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Business Reg / TIN / KRA / TRA Number *</label>
            <input
              type="text"
              required
              value={reg}
              onChange={(e) => setReg(e.target.value)}
              placeholder="e.g. PVT-ABC1234 / TIN 100-234-567"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
            />
          </div>

          {/* Business Office / Showroom Geolocation Pin Dropper */}
          <LocationPinPicker
            lat={dealerLat}
            lng={dealerLng}
            country={country}
            label="Pin Showroom / Office GPS Location"
            onChangeLocation={(nLat, nLng) => {
              setDealerLat(nLat);
              setDealerLng(nLng);
            }}
          />

          {/* ID Photo */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Upload Director ID / Passport Photo *</label>
            <div className="relative border border-dashed border-slate-700 hover:border-amber-500/50 bg-slate-950 rounded-xl p-3 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <Upload className="w-4 h-4 text-amber-400" />
                <span>{idFile ? idFile.name : 'Click to attach Director ID or Passport'}</span>
              </div>
            </div>
          </div>

          {/* Dealer License Permit */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Upload Mining / Dealer License Certificate (Optional)</label>
            <div className="relative border border-dashed border-slate-700 hover:border-amber-500/50 bg-slate-950 rounded-xl p-3 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setLicenseFile(e.target.files?.[0] || null)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>{licenseFile ? licenseFile.name : 'Click to attach official License / Registration document'}</span>
              </div>
            </div>
          </div>

          {/* Selfie Capture */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Live Face Verification Scan *</label>
            {capturedSelfie ? (
              <div className="flex items-center justify-between bg-slate-950 border border-emerald-500/50 p-2 rounded-xl text-xs text-emerald-400">
                <span className="flex items-center gap-2 font-bold">
                  <CheckCircle className="w-4 h-4" /> Selfie scan captured!
                </span>
                <button
                  type="button"
                  onClick={() => setCapturedSelfie(null)}
                  className="text-slate-400 hover:text-white underline text-[11px]"
                >
                  Retake
                </button>
              </div>
            ) : showLiveCamera ? (
              <div className="space-y-2 text-center bg-black p-2 rounded-xl border border-amber-500">
                <video ref={videoRef} autoPlay playsInline className="w-full h-40 object-cover rounded-lg" />
                <button
                  type="button"
                  onClick={snapSelfie}
                  className="px-4 py-1.5 bg-amber-500 text-slate-950 font-bold text-xs rounded-lg cursor-pointer"
                >
                  Snap Selfie
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startSelfieCamera}
                  className="flex-1 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Camera className="w-4 h-4 text-amber-400" /> Take Live Camera Selfie
                </button>

                <div className="relative shrink-0">
                  <input
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={(e) => setFaceFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <button
                    type="button"
                    className="bg-slate-950 border border-slate-700 text-slate-400 text-xs px-3 py-2.5 rounded-xl cursor-pointer"
                  >
                    {faceFile ? 'File Attached' : 'Upload Selfie File'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black py-3 rounded-xl transition-all shadow-lg text-sm cursor-pointer flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isSubmitting ? 'Registering Dealer Profile...' : 'Submit Dealer & Supplier Registration'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
