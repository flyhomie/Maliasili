import React, { useState } from 'react';
import { 
  Compass, Store, Sparkles, Ship, User as UserIcon, Settings, 
  Moon, Sun, Eye, EyeOff, ShieldCheck, LogOut, Award, ChevronRight, 
  MapPin, Camera, X, Check, Globe, Sliders, Layers, RefreshCw
} from 'lucide-react';
import { User, CountryCode } from '../types';
import { getProspectorBadgeForUser } from '../utils/prospectorBadges';
import { getUsers, setCurrentUser } from '../utils/storage';

interface MobileBottomBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onOpenDealer: () => void;
  onOpenAddLocation: () => void;
  onSignOut: () => void;
  theme: string;
  onToggleTheme: () => void;
  isHeaderHidden: boolean;
  onToggleHideHeader: () => void;
  selectedCountry?: CountryCode;
  onSelectCountry?: (country: CountryCode) => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuth,
  onOpenDealer,
  onOpenAddLocation,
  onSignOut,
  theme,
  onToggleTheme,
  isHeaderHidden,
  onToggleHideHeader,
  selectedCountry = 'Kenya',
  onSelectCountry,
}) => {
  const isDark = theme === 'dark';

  // Modals for Mobile Profile & Settings
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const savedUsers = getUsers();
  const userBadge = getProspectorBadgeForUser(currentUser);

  const handleSwitchUser = (u: User) => {
    setCurrentUser(u);
    window.location.reload();
  };

  return (
    <>
      {/* FIXED MOBILE BOTTOM NAVIGATION BAR */}
      <nav 
        aria-label="Mobile Navigation"
        className={`fixed bottom-0 left-0 right-0 z-[990] md:hidden px-2 py-1.5 border-t backdrop-blur-2xl transition-all ${
          isDark 
            ? 'bg-slate-950/95 border-amber-500/30 text-slate-200 shadow-2xl shadow-amber-500/10' 
            : 'bg-white/95 border-slate-200 text-slate-800 shadow-xl'
        }`}
      >
        <div className="max-w-md mx-auto flex items-center justify-around relative">
          
          {/* 1. Home / Map Tab */}
          <button
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'map' 
                ? 'text-amber-400 font-extrabold scale-105' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className={`w-5 h-5 ${activeTab === 'map' ? 'text-amber-400 drop-shadow' : ''}`} />
            <span className="text-[10px] tracking-tight mt-0.5">Map</span>
          </button>

          {/* 2. Directory Tab */}
          <button
            onClick={() => setActiveTab('directory')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'directory' 
                ? 'text-amber-400 font-extrabold scale-105' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Store className={`w-5 h-5 ${activeTab === 'directory' ? 'text-amber-400 drop-shadow' : ''}`} />
            <span className="text-[10px] tracking-tight mt-0.5">Directory</span>
            <span className="absolute top-0.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          </button>

          {/* 3. CENTER ELEVATED ACTION: Discover AI / Pin */}
          <button
            onClick={() => setActiveTab('discovery')}
            className="flex flex-col items-center justify-center -mt-5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 p-0.5 shadow-lg shadow-amber-500/40 border-2 border-slate-950 flex items-center justify-center transition-transform group-active:scale-95">
              <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-amber-400">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
            </div>
            <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest mt-0.5">Discover</span>
          </button>

          {/* 4. Trade / Export Tab */}
          <button
            onClick={() => setActiveTab('trade')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'trade' 
                ? 'text-amber-400 font-extrabold scale-105' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Ship className={`w-5 h-5 ${activeTab === 'trade' ? 'text-amber-400 drop-shadow' : ''}`} />
            <span className="text-[10px] tracking-tight mt-0.5">Trade</span>
          </button>

          {/* 5. Profile Tab */}
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-2 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer relative"
          >
            <div className="relative">
              <UserIcon className="w-5 h-5" />
              {currentUser?.dealerVerified && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950" />
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">Profile</span>
          </button>

          {/* 6. Settings Gear Tab */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-2 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">Settings</span>
          </button>

        </div>
      </nav>

      {/* MOBILE PROFILE MODAL DRAWER */}
      {isProfileOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl border p-6 space-y-5 animate-in slide-in-from-bottom duration-200 ${
            isDark ? 'bg-slate-950 border-amber-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black leading-tight">Explorer Profile</h3>
                  <p className="text-[11px] text-slate-400">Prospector Level & Account Status</p>
                </div>
              </div>

              <button
                onClick={() => setIsProfileOpen(false)}
                className="p-1.5 rounded-full bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Prospector Badge Card */}
            <div className={`p-4 rounded-2xl border ${userBadge.badgeStyle} space-y-2`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                  <span>{userBadge.shortTag}</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-slate-950/60 px-2 py-0.5 rounded text-amber-300">
                  {userBadge.exp} / {userBadge.nextLevelExp} EXP
                </span>
              </div>

              <div className="text-sm font-bold text-white">{currentUser ? currentUser.name : 'Guest Prospector'}</div>
              <div className="text-[11px] text-slate-300">{userBadge.subtitle}</div>

              {/* Progress bar */}
              <div className="w-full bg-slate-950/50 rounded-full h-1.5 overflow-hidden mt-2">
                <div 
                  className="bg-amber-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((userBadge.exp / userBadge.nextLevelExp) * 100))}%` }}
                />
              </div>

              <div className="pt-2 flex flex-wrap gap-1 text-[10px]">
                {userBadge.perks.map((p, idx) => (
                  <span key={idx} className="bg-slate-950/80 px-2 py-0.5 rounded text-amber-200 font-semibold border border-amber-500/20">
                    ✓ {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2">
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  onOpenDealer();
                }}
                className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center justify-between cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <span className="flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  <span>Dealer Verification Portal</span>
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  onOpenAddLocation();
                }}
                className="w-full py-2.5 px-4 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <span>Pin New Mineral Deposit</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Account Switcher */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Switch Account Role</span>
                <span className="text-[10px] text-amber-400">Demo Profiles</span>
              </div>

              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {savedUsers.map((u) => {
                  const isCurrent = currentUser?.email === u.email;
                  return (
                    <div
                      key={u.id}
                      onClick={() => handleSwitchUser(u)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                        isCurrent
                          ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-black text-amber-400">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="leading-none text-xs">{u.name}</div>
                          <div className="text-[10px] text-slate-400">{u.role === 'dealer' ? '👑 Verified Dealer' : u.role}</div>
                        </div>
                      </div>

                      {isCurrent && <Check className="w-4 h-4 text-amber-400" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sign Out or Login */}
            <div className="pt-2">
              {currentUser ? (
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onSignOut();
                  }}
                  className="w-full py-2.5 text-rose-400 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({currentUser.name})</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full py-3 bg-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Log In or Create Account</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* MOBILE SETTINGS MODAL DRAWER */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl border p-6 space-y-5 animate-in slide-in-from-bottom duration-200 ${
            isDark ? 'bg-slate-950 border-amber-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black leading-tight">Cadastre Mobile Settings</h3>
              </div>

              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-full bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Display Mode Settings */}
            <div className="space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Appearance & Layout</div>

              {/* Dark/Light Theme Toggle */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-2.5">
                  {isDark ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  <div>
                    <div className="text-xs font-bold text-white">Color Theme</div>
                    <div className="text-[10px] text-slate-400">{isDark ? 'Dark Sapphire Theme' : 'Light Quartz Theme'}</div>
                  </div>
                </div>

                <button
                  onClick={onToggleTheme}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs cursor-pointer"
                >
                  Switch to {isDark ? 'Light' : 'Dark'}
                </button>
              </div>

              {/* Hide / Show Top Navbar */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-2.5">
                  {isHeaderHidden ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4 text-amber-400" />}
                  <div>
                    <div className="text-xs font-bold text-white">Top Header Navbar</div>
                    <div className="text-[10px] text-slate-400">
                      {isHeaderHidden ? 'Header is Hidden (Max Screen)' : 'Header is Visible'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={onToggleHideHeader}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs cursor-pointer"
                >
                  {isHeaderHidden ? 'Show Header' : 'Hide Header'}
                </button>
              </div>
            </div>

            {/* Regional Cadastre Switcher */}
            {onSelectCountry && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  <span>Default Regional Cadastre</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { code: 'Kenya', label: '🇰🇪 Kenya' },
                    { code: 'Tanzania', label: '🇹🇿 Tanzania' },
                    { code: 'Uganda', label: '🇺🇬 Uganda' },
                    { code: 'Ethiopia', label: '🇪🇹 Ethiopia' },
                    { code: 'Somalia', label: '🇸🇴 Somalia' },
                  ].map((c) => {
                    const isSelected = selectedCountry === c.code;
                    return (
                      <button
                        key={c.code}
                        onClick={() => {
                          onSelectCountry(c.code as CountryCode);
                          setIsSettingsOpen(false);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span>{c.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cache / System Actions */}
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  window.location.reload();
                }}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-800 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>Refresh Cadastre Map Engine</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
