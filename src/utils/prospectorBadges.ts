import { LocationItem, User } from '../types';

export interface ProspectorBadgeInfo {
  level: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  shortTag: string;
  badgeStyle: string;
  borderStyle: string;
  glowStyle: string;
  iconName: 'Crown' | 'Award' | 'ShieldCheck' | 'HardHat';
  exp: number;
  nextLevelExp: number;
  perks: string[];
}

export function getProspectorBadgeForItem(item: LocationItem): ProspectorBadgeInfo {
  // Compute score based on item verification, photos, camera-verification, value, etc.
  let points = 50; // Base score for any registered item

  if (item.verified) points += 150;
  if (item.offeringDetails?.cameraVerified) points += 250;
  if (item.photos && item.photos.length > 0) points += 100 * item.photos.length;
  if (item.type === 'shop' || item.type === 'trader') points += 150;
  if (item.type === 'discovery') points += 200;
  if (item.value && (item.value.includes('$') || item.value.includes('oz') || item.value.includes('ct'))) points += 100;
  if (item.contact) points += 50;

  if (points >= 600 || (item.verified && item.offeringDetails?.cameraVerified) || (item.verified && item.type === 'shop')) {
    return {
      level: 4,
      title: 'Master Prospector',
      subtitle: 'Top Tier Cadastre Authority',
      shortTag: '👑 Level 4: Master',
      badgeStyle: 'bg-gradient-to-r from-amber-500/25 via-yellow-500/20 to-amber-600/25 text-amber-300 border-amber-400/50',
      borderStyle: 'border-amber-500/50 hover:border-amber-400',
      glowStyle: 'shadow-amber-500/20',
      iconName: 'Crown',
      exp: points,
      nextLevelExp: 1000,
      perks: ['Verified Export Clearance', 'Priority Buyers Match', 'Spotlighted Directory Listing'],
    };
  }

  if (points >= 350 || item.offeringDetails?.cameraVerified || item.type === 'discovery' || item.type === 'trader') {
    return {
      level: 3,
      title: 'Veteran Explorer',
      subtitle: 'Certified Field Contributor',
      shortTag: '🏅 Level 3: Veteran',
      badgeStyle: 'bg-gradient-to-r from-emerald-500/25 to-teal-500/25 text-emerald-300 border-emerald-400/50',
      borderStyle: 'border-emerald-500/40 hover:border-emerald-400',
      glowStyle: 'shadow-emerald-500/20',
      iconName: 'Award',
      exp: points,
      nextLevelExp: 600,
      perks: ['AI Camera Authenticated', 'Direct Trader Chat', 'Cadastre Map Verified'],
    };
  }

  if (points >= 150 || item.verified || item.type === 'shop' || item.type === 'equipment') {
    return {
      level: 2,
      title: 'Certified Dealer',
      subtitle: 'Licensed Regional Outlet',
      shortTag: '📜 Level 2: Dealer',
      badgeStyle: 'bg-gradient-to-r from-cyan-500/25 to-blue-500/25 text-cyan-300 border-cyan-400/50',
      borderStyle: 'border-cyan-500/40 hover:border-cyan-400',
      glowStyle: 'shadow-cyan-500/20',
      iconName: 'ShieldCheck',
      exp: points,
      nextLevelExp: 350,
      perks: ['Official Directory Entry', 'Phone Verification Badge', 'Escrow Trade Eligible'],
    };
  }

  return {
    level: 1,
    title: 'Field Scout',
    subtitle: 'Artisanal Mining Explorer',
    shortTag: '⛏️ Level 1: Scout',
    badgeStyle: 'bg-gradient-to-r from-purple-500/20 to-slate-800/40 text-purple-300 border-purple-500/30',
    borderStyle: 'border-slate-800 hover:border-slate-700',
    glowStyle: 'shadow-purple-500/10',
    iconName: 'HardHat',
    exp: points,
    nextLevelExp: 150,
    perks: ['GPS Coordinates Logged', 'Community Directory Entry'],
  };
}

export function getProspectorBadgeForUser(user: User | null): ProspectorBadgeInfo {
  if (!user) {
    return {
      level: 1,
      title: 'Field Scout',
      subtitle: 'Guest Explorer',
      shortTag: '⛏️ Level 1: Scout',
      badgeStyle: 'bg-gradient-to-r from-slate-800 to-slate-900 text-slate-300 border-slate-700',
      borderStyle: 'border-slate-800',
      glowStyle: '',
      iconName: 'HardHat',
      exp: 50,
      nextLevelExp: 150,
      perks: ['Explore Cadastre Map', 'View Verified Directory'],
    };
  }

  if (user.role === 'admin' || (user.dealerVerified && user.dealerInfo?.status === 'approved')) {
    return {
      level: 4,
      title: 'Master Prospector',
      subtitle: user.dealerInfo?.category || 'Certified Government Dealer',
      shortTag: '👑 Level 4: Master Dealer',
      badgeStyle: 'bg-gradient-to-r from-amber-500/30 via-yellow-500/20 to-amber-600/30 text-amber-300 border-amber-400',
      borderStyle: 'border-amber-500/50',
      glowStyle: 'shadow-amber-500/30',
      iconName: 'Crown',
      exp: 1250,
      nextLevelExp: 2000,
      perks: ['Full Export Clearance', 'VIP Trade Escrow', 'Priority Prospector Status'],
    };
  }

  if (user.role === 'dealer' || user.dealerInfo) {
    return {
      level: 3,
      title: 'Veteran Explorer',
      subtitle: 'Licensed Trader Application',
      shortTag: '🏅 Level 3: Veteran',
      badgeStyle: 'bg-gradient-to-r from-emerald-500/25 to-teal-500/25 text-emerald-300 border-emerald-400',
      borderStyle: 'border-emerald-500/50',
      glowStyle: 'shadow-emerald-500/20',
      iconName: 'Award',
      exp: 480,
      nextLevelExp: 600,
      perks: ['Dealer Verification Pending', 'Unlimited GPS Discoveries'],
    };
  }

  return {
    level: 2,
    title: 'Certified Scout',
    subtitle: 'Registered Active Explorer',
    shortTag: '📜 Level 2: Active Scout',
    badgeStyle: 'bg-gradient-to-r from-cyan-500/25 to-blue-500/25 text-cyan-300 border-cyan-400',
    borderStyle: 'border-cyan-500/40',
    glowStyle: 'shadow-cyan-500/20',
    iconName: 'ShieldCheck',
    exp: 220,
    nextLevelExp: 350,
    perks: ['Pin Custom GPS Deposits', 'AI Gem Identification Access'],
  };
}
