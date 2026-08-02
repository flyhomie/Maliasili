import React, { useState, useRef, useEffect } from 'react';
import { 
  Gem, Compass, Store, Ship, Scale, BarChart3, Bot, Plus, 
  User as UserIcon, LogOut, Award, Sun, Moon, Eye, EyeOff, Sparkles, Camera,
  ChevronDown, UserCheck, Users, ShieldCheck
} from 'lucide-react';
import { User } from '../types';
import { getUsers, setCurrentUser } from '../utils/storage';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onOpenDealer: () => void;
  onOpenAddLocation: () => void;
  onOpenLegalNavigator?: () => void;
  onSignOut: () => void;
  onSelectUser?: (user: User) => void;
  depositsCount: number;
  theme: string;
  onToggleTheme: () => void;
  isHeaderHidden: boolean;
  onToggleHideHeader: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuth,
  onOpenDealer,
  onOpenAddLocation,
  onOpenLegalNavigator,
  onSignOut,
  onSelectUser,
  depositsCount,
  theme,
  onToggleTheme,
  isHeaderHidden,
  onToggleHideHeader,
}) => {
  const isDark = theme === 'dark';
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const savedUsers = getUsers();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwitchAccount = (u: User) => {
    setCurrentUser(u);
    if (onSelectUser) {
      onSelectUser(u);
    }
    setIsUserMenuOpen(false);
  };

  return (
    <nav className={`sticky top-0 z-50 backdrop-blur-md border-b shadow-xl transition-all duration-300 ${
      isHeaderHidden ? '-translate-y-full opacity-0 pointer-events-none h-0 overflow-hidden' : 'translate-y-0 opacity-100'
    } ${
      isDark 
        ? 'bg-slate-950/90 border-amber-500/20 text-slate-100' 
        : 'bg-white/95 border-amber-500/30 text-slate-900'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div 
          onClick={() => setActiveTab('map')} 
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/25 group-hover:scale-105 group-hover:shadow-amber-500/40 transition-all border border-amber-300/40">
            <Compass className="w-5 h-5 text-slate-950 absolute opacity-30" />
            <Gem className="w-5 h-5 text-slate-950 relative z-10 drop-shadow-sm" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className={`text-xl font-black tracking-tight bg-gradient-to-r ${
                isDark ? 'from-amber-100 via-amber-300 to-amber-500' : 'from-amber-700 via-amber-800 to-amber-900'
              } bg-clip-text text-transparent drop-shadow-sm`}>
                MALIASILI
              </span>
              <span className="text-base">🦁</span>
            </div>
            <span className="text-[9px] font-extrabold tracking-widest text-amber-500 uppercase flex items-center gap-1">
              <span>MINERAL & GEM SAFARI</span>
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-1 lg:space-x-1.5">
          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'map'
                ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30 shadow-sm'
                : isDark ? 'text-slate-300 hover:text-white hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Map</span>
            <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full border border-amber-500/20 ${
              isDark ? 'bg-slate-800 text-amber-400' : 'bg-amber-100 text-amber-800'
            }`}>
              {depositsCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('discovery')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'discovery'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                : 'text-emerald-400 hover:bg-emerald-500/10'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Discover & Pin</span>
          </button>

          <button
            onClick={() => setActiveTab('directory')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'directory'
                ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30 shadow-sm'
                : isDark ? 'text-slate-300 hover:text-white hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Directory</span>
          </button>

          <button
            onClick={() => setActiveTab('trade')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'trade'
                ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30 shadow-sm'
                : isDark ? 'text-slate-300 hover:text-white hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Ship className="w-4 h-4" />
            <span>Trade</span>
          </button>

          <button
            onClick={() => setActiveTab('legal')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'legal'
                ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30 shadow-sm'
                : isDark ? 'text-slate-300 hover:text-white hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Legal</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30 shadow-sm'
                : isDark ? 'text-slate-300 hover:text-white hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                : 'text-amber-400 hover:bg-amber-500/10'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI Expert</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleTheme}
            className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
              isDark 
                ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800' 
                : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
            }`}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={onToggleHideHeader}
            className={`p-2 rounded-xl border transition-all cursor-pointer hidden sm:flex items-center justify-center ${
              isDark 
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="Hide Header for Fullscreen Map Mode"
          >
            <EyeOff className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenAddLocation}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden xs:inline">Add Spot</span>
          </button>

          {/* Account Profile Pill / Switcher */}
          <div className="relative" ref={menuRef}>
            {currentUser ? (
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-2 border pl-2.5 pr-2 py-1 rounded-xl transition-all cursor-pointer ${
                  isDark ? 'bg-slate-900 hover:bg-slate-850 border-slate-800' : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 font-bold text-xs">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden lg:block text-left">
                  <div className={`text-xs font-semibold line-clamp-1 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {currentUser.name}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    {currentUser.role === 'dealer' ? (
                      <span className="text-emerald-500 flex items-center gap-0.5 font-semibold">
                        <Award className="w-2.5 h-2.5" /> Dealer ✓
                      </span>
                    ) : (
                      <span>Spotter Account</span>
                    )}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className={`flex items-center gap-1.5 font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 hover:bg-slate-800 text-amber-400 border-amber-500/30'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'
                }`}
              >
                <UserIcon className="w-4 h-4" />
                <span>Sign In</span>
                {savedUsers.length > 0 && (
                  <span className="bg-amber-500/20 text-amber-400 px-1.5 py-0.2 rounded-full text-[10px] border border-amber-500/30">
                    {savedUsers.length}
                  </span>
                )}
              </button>
            )}

            {/* Account Switcher Dropdown */}
            {isUserMenuOpen && currentUser && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-3 z-[100] space-y-3">
                {/* Active Profile Info */}
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold text-xs flex items-center justify-center">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white line-clamp-1">{currentUser.name}</div>
                      <div className="text-[10px] text-slate-400">{currentUser.email}</div>
                    </div>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">Role:</span>
                    <span className={currentUser.role === 'dealer' ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                      {currentUser.role === 'dealer' ? 'Verified Dealer ✓' : 'Standard Spotter'}
                    </span>
                  </div>
                </div>

                {/* Saved Accounts for 1-Click Switching */}
                {savedUsers.length > 1 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider px-1 flex items-center justify-between">
                      <span>Switch Saved Account</span>
                      <Users className="w-3 h-3 text-slate-500" />
                    </div>

                    <div className="space-y-1 max-h-36 overflow-y-auto">
                      {savedUsers.map((u) => {
                        const isActive = u.id === currentUser.id;
                        return (
                          <button
                            key={u.id}
                            onClick={() => handleSwitchAccount(u)}
                            disabled={isActive}
                            className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer ${
                              isActive
                                ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold'
                                : 'bg-slate-950/60 hover:bg-slate-950 text-slate-300 border border-transparent hover:border-slate-800'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-800 text-slate-200 text-[10px] font-bold flex items-center justify-center">
                                {u.name.charAt(0).toUpperCase()}
                              </div>
                              <span className="truncate max-w-[140px]">{u.name}</span>
                            </div>
                            {isActive ? (
                              <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            ) : (
                              <span className="text-[10px] text-amber-500/80 font-medium hover:underline">Switch</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-2 border-t border-slate-800 space-y-1">
                  {currentUser.role !== 'dealer' && (
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenDealer();
                      }}
                      className="w-full text-left p-2 hover:bg-amber-500/10 text-amber-400 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Apply for Verified Dealer Status</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full text-left p-2 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Manage All Saved Accounts</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full text-left p-2 hover:bg-rose-500/10 text-rose-400 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out Current Session</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Row */}
      <div className={`md:hidden flex items-center justify-around px-2 py-2 border-t text-xs overflow-x-auto ${
        isDark ? 'bg-slate-950 border-slate-800/80' : 'bg-slate-50 border-slate-200'
      }`}>
        <button
          onClick={() => setActiveTab('map')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded ${
            activeTab === 'map' ? 'text-amber-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Map</span>
        </button>

        <button
          onClick={() => setActiveTab('discovery')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded ${
            activeTab === 'discovery' ? 'text-emerald-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Camera className="w-4 h-4 text-emerald-400" />
          <span>Discover</span>
        </button>

        <button
          onClick={() => setActiveTab('directory')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded ${
            activeTab === 'directory' ? 'text-amber-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Directory</span>
        </button>

        <button
          onClick={() => setActiveTab('trade')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded ${
            activeTab === 'trade' ? 'text-amber-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Ship className="w-4 h-4" />
          <span>Trade</span>
        </button>

        <button
          onClick={() => setActiveTab('legal')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded ${
            activeTab === 'legal' ? 'text-amber-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Legal</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded ${
            activeTab === 'ai' ? 'text-amber-400 font-semibold' : 'text-slate-400'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>AI</span>
        </button>
      </div>
    </nav>
  );
};
