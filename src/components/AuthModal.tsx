import React, { useState, useEffect } from 'react';
import { X, UserPlus, LogIn, Lock, Mail, User as UserIcon, Trash2, ShieldCheck, Award, ArrowRight, Check } from 'lucide-react';
import { User } from '../types';
import { getUsers, saveUsers, setCurrentUser, removeSavedUser } from '../utils/storage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [infoMsg, setInfoMsg] = useState<string>('');
  const [savedUsers, setSavedUsers] = useState<User[]>([]);

  useEffect(() => {
    if (isOpen) {
      const users = getUsers();
      setSavedUsers(users);
      setErrorMsg('');
      setInfoMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleQuickLogin = (user: User) => {
    setCurrentUser(user);
    onSuccess(user);
    onClose();
  };

  const handleRemoveAccount = (e: React.MouseEvent, userId: string) => {
    e.stopPropagation();
    const updated = removeSavedUser(userId);
    setSavedUsers(updated);
    setInfoMsg('Saved account removed from this device.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMsg('Please enter email and password.');
      return;
    }

    const users = getUsers();
    const existingUser = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (isSignUp) {
      if (!cleanName) {
        setErrorMsg('Please enter your full name.');
        return;
      }

      if (existingUser) {
        // If password matches existing account, log them in!
        if (existingUser.password && existingUser.password === cleanPassword) {
          setCurrentUser(existingUser);
          onSuccess(existingUser);
          onClose();
          return;
        }

        // Auto-switch to Sign In tab and inform user
        setIsSignUp(false);
        setInfoMsg(`Account "${cleanEmail}" is already registered on this device. Please enter your password to sign in or select your account above.`);
        return;
      }

      // Create new account
      const newUser: User = {
        id: 'u_' + Date.now(),
        email: cleanEmail,
        password: cleanPassword,
        name: cleanName,
        role: 'user',
        dealerVerified: false,
      };

      users.unshift(newUser);
      saveUsers(users);
      setCurrentUser(newUser);
      onSuccess(newUser);
      onClose();
    } else {
      if (!existingUser) {
        setErrorMsg(`No account found for "${cleanEmail}". Click 'Sign Up' below to create a new account.`);
        return;
      }

      if (existingUser.password && existingUser.password !== cleanPassword) {
        setErrorMsg('Incorrect password. Please try again or select your saved account above.');
        return;
      }

      // Standard sign in success
      setCurrentUser(existingUser);
      onSuccess(existingUser);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl relative space-y-5 my-6 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Header */}
        <div className="text-center space-y-1">
          <h2 className="text-xl font-bold text-white flex items-center justify-center gap-2">
            {isSignUp ? <UserPlus className="w-5 h-5 text-amber-400" /> : <LogIn className="w-5 h-5 text-amber-400" />}
            <span>{isSignUp ? 'Create Maliasili Account' : 'Sign In / Choose Account'}</span>
          </h2>
          <p className="text-xs text-slate-400">
            {isSignUp
              ? 'Join East Africa\'s premier mineral intelligence network.'
              : 'Select a saved account below or sign in with your credentials.'}
          </p>
        </div>

        {/* Saved Accounts Section */}
        {savedUsers.length > 0 && (
          <div className="bg-slate-950 border border-slate-800/80 p-3.5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Saved Accounts on This Device</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">1-Click Fast Login</span>
            </div>

            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
              {savedUsers.map((u) => (
                <div
                  key={u.id}
                  onClick={() => handleQuickLogin(u)}
                  className="flex items-center justify-between bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/50 p-2.5 rounded-xl transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-slate-950 font-black text-xs flex items-center justify-center shadow-md">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-amber-400 flex items-center gap-2">
                        <span>{u.name}</span>
                        {u.role === 'dealer' && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded font-semibold flex items-center gap-0.5">
                            <Award className="w-2.5 h-2.5" /> Dealer ✓
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">{u.email}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="px-2.5 py-1 bg-amber-500/15 group-hover:bg-amber-500 text-amber-400 group-hover:text-slate-950 font-bold text-[11px] rounded-lg transition-all flex items-center gap-1"
                    >
                      <span>Login</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleRemoveAccount(e, u.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                      title="Remove saved account from device"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notifications */}
        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl text-xs text-rose-400 font-medium text-center">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl text-xs text-amber-300 font-medium text-center">
            {infoMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kipchoge Keino"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
            />
            <label htmlFor="rememberMe" className="text-xs text-slate-400 cursor-pointer select-none">
              Remember this account on this device
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-2.5 rounded-xl transition-all shadow-lg text-sm cursor-pointer mt-2"
          >
            {isSignUp ? 'Create & Save Account' : 'Sign In'}
          </button>
        </form>

        {/* Mode Toggle */}
        <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800">
          <span>{isSignUp ? 'Already registered on this device or network?' : "Don't have an account?"}</span>{' '}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg('');
              setInfoMsg('');
            }}
            className="text-amber-400 hover:underline font-semibold"
          >
            {isSignUp ? 'Sign In to Existing Account' : 'Create New Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
