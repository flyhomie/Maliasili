import React, { useState } from 'react';
import { 
  Scale, FileText, AlertTriangle, ShieldCheck, CheckSquare, Square, 
  Building, Info, HardHat, Award, Clock, DollarSign, FileCheck, Layers,
  Calculator, Sparkles, ArrowRight, CheckCircle2, ChevronRight, Gem, Store, Wrench
} from 'lucide-react';
import { LEGAL_LICENSES } from '../data/defaultData';
import { CountryCode } from '../types';

interface LegalViewProps {
  theme?: string;
  onOpenLegalNavigator?: (country?: CountryCode) => void;
  onOpenDealerModal?: () => void;
}

export const LegalView: React.FC<LegalViewProps> = ({ 
  theme = 'dark',
  onOpenLegalNavigator,
  onOpenDealerModal,
}) => {
  const isDark = theme === 'dark';

  const [selectedCountry, setSelectedCountry] = useState<CountryCode>('Kenya');
  const [activeTab, setActiveTab] = useState<'mine' | 'dealer' | 'artisanal' | 'export' | 'checklist'>('mine');
  
  // Dealer Interactive Calculator State
  const [dealerCategory, setDealerCategory] = useState<'tier1' | 'tier2' | 'tier3' | 'tier4'>('tier1');
  const [annualTurnoverUsd, setAnnualTurnoverUsd] = useState<number>(100000);
  const [branchesCount, setBranchesCount] = useState<number>(1);
  const [dealerChecklist, setDealerChecklist] = useState<Record<string, boolean>>({
    inc: true,
    tax: true,
    id: true,
    bank: false,
    premise: true,
    nema: false,
  });

  const toggleDealerDoc = (key: string) => {
    setDealerChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const dealerDocKeys = Object.keys(dealerChecklist);
  const dealerDocsChecked = dealerDocKeys.filter((k) => dealerChecklist[k]).length;
  const dealerReadinessPercent = Math.round((dealerDocsChecked / dealerDocKeys.length) * 100);

  // Dynamic fee calculation based on selected tier and turnover
  const getDealerCalculations = () => {
    switch (dealerCategory) {
      case 'tier1': // Full Dealer & Exporter
        return {
          title: 'Class A: Full Gemstone & Mineral Dealer Export License',
          baseFeeKes: 200000 + (branchesCount - 1) * 30000,
          baseFeeUsd: 1500 + (branchesCount - 1) * 250,
          bondUsd: Math.max(10000, Math.round(annualTurnoverUsd * 0.1)),
          timeframeDays: '14 - 21 Days',
          royaltyRate: '5% (Raw) / 1% (Cut Gems)',
          authority: selectedCountry === 'Kenya' ? 'State Department for Mining / Mining Rights Board' : 'Ministry of Minerals',
          badge: 'International Export Rights',
        };
      case 'tier2': // Lapidary & Gem Cutting
        return {
          title: 'Class B: Mineral Processing & Lapidary Cutting License',
          baseFeeKes: 65000 + (branchesCount - 1) * 15000,
          baseFeeUsd: 500 + (branchesCount - 1) * 100,
          bondUsd: 5000,
          timeframeDays: '7 - 14 Days',
          royaltyRate: '1% Incentive Royalty Rate',
          authority: 'Ministry Value Addition Bureau',
          badge: 'Tax Incentive Rate',
        };
      case 'tier3': // Gold & Precious Metals
        return {
          title: 'Class C: Precious Metals (Gold & Silver) Exchange License',
          baseFeeKes: 350000 + (branchesCount - 1) * 50000,
          baseFeeUsd: 2600 + (branchesCount - 1) * 400,
          bondUsd: Math.max(25000, Math.round(annualTurnoverUsd * 0.15)),
          timeframeDays: '21 - 30 Days',
          royaltyRate: '5% Gross Bullion Royalty',
          authority: 'Central Bank & State Department for Mining',
          badge: 'Bullion & Vault Trading',
        };
      default: // Artisanal Broker
        return {
          title: 'Class D: Artisanal & Regional Mineral Buyer Permit',
          baseFeeKes: 20000,
          baseFeeUsd: 150,
          bondUsd: 1000,
          timeframeDays: '3 - 5 Days',
          royaltyRate: 'Domestic Trade (Standard State Royalty at Gate)',
          authority: 'County Mining Committee / Officer',
          badge: 'Artisanal Direct Purchase',
        };
    }
  };

  const currentCalc = getDealerCalculations();

  const [checkedLicenses, setCheckedLicenses] = useState<Record<string, boolean>>({
    lk1: true,
    lk2: true,
    ltz1: true,
  });

  const toggleLicense = (id: string) => {
    setCheckedLicenses((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const countryLicenses = LEGAL_LICENSES.filter((l) => l.country === selectedCountry);
  const requiredCount = countryLicenses.filter((l) => l.required).length || 1;
  const checkedRequiredCount = countryLicenses.filter((l) => l.required && checkedLicenses[l.id]).length;
  const readinessPercent = Math.round((checkedRequiredCount / requiredCount) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 ${
        isDark 
          ? 'bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-slate-800' 
          : 'bg-gradient-to-r from-white via-slate-50 to-amber-50/30 border-slate-200'
      }`}>
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Scale className="w-3.5 h-3.5" />
            <span>East Africa Regional Mining Cadastre & Legal Portal</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Legal Guidance & Licensing Portal
          </h2>
          <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Step-by-step regulatory instructions for registering mines, obtaining mineral dealer licenses, lapidary permits, and securing customs export clearance across Kenya, Tanzania, Uganda, Ethiopia, and Somalia.
          </p>
        </div>

        {/* Readiness Meter & Navigator Modal Launcher */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={() => onOpenLegalNavigator?.(selectedCountry)}
            className="px-4 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-2xl text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            <span>Launch Legal Navigator Modal</span>
          </button>

          <div className={`p-4 rounded-2xl border flex items-center gap-4 ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-md'
          }`}>
            <div>
              <div className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {selectedCountry} Compliance
              </div>
              <div className="text-xl font-black text-amber-500">{readinessPercent}% Verified</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-500/10 border-2 border-amber-500/40 flex items-center justify-center font-bold text-xs text-amber-500">
              {checkedRequiredCount}/{requiredCount}
            </div>
          </div>
        </div>
      </div>

      {/* Country Switcher Tabs */}
      <div className="space-y-2">
        <label className={`block text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Select Jurisdiction / Nation
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {(['Kenya', 'Tanzania', 'Uganda', 'Ethiopia', 'Somalia'] as CountryCode[]).map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCountry(c)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
                selectedCountry === c
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg'
                  : isDark
                  ? 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  : 'bg-white text-slate-700 border-slate-200 hover:text-slate-900'
              }`}
            >
              <span>{c === 'Kenya' ? '🇰🇪' : c === 'Tanzania' ? '🇹🇿' : c === 'Uganda' ? '🇺🇬' : c === 'Ethiopia' ? '🇪🇹' : '🇸🇴'}</span>
              <span>{c}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Registration Guide Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-800">
        <button
          onClick={() => setActiveTab('mine')}
          className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'mine'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : isDark
              ? 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
              : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <HardHat className="w-4 h-4" />
          <span>Register a Mine / Permit</span>
        </button>

        <button
          onClick={() => setActiveTab('dealer')}
          className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'dealer'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : isDark
              ? 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
              : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Register as Mineral Dealer</span>
        </button>

        <button
          onClick={() => setActiveTab('artisanal')}
          className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'artisanal'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : isDark
              ? 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
              : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Artisanal Permits</span>
        </button>

        <button
          onClick={() => setActiveTab('export')}
          className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'export'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : isDark
              ? 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
              : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Export Permits & Royalties</span>
        </button>

        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'checklist'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : isDark
              ? 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
              : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Licenses Checklist</span>
        </button>
      </div>

      {/* TAB 1: MINE REGISTRATION GUIDANCE BY COUNTRY */}
      {activeTab === 'mine' && (
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
              <div>
                <h3 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  <HardHat className="w-5 h-5 text-amber-500" />
                  <span>How to Register a Mine in {selectedCountry}</span>
                </h3>
                <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {selectedCountry === 'Kenya' && 'Under Kenya Mining Act 2016, submit applications via Online Mining Cadastre Portal (OMCP).'}
                  {selectedCountry === 'Tanzania' && 'Under Tanzania Mining Act Cap 123 (Amended 2019), register via the Mining Commission Cadastre.'}
                  {selectedCountry === 'Uganda' && 'Under Mining and Minerals Act 2022, register via Directorate of Geological Survey and Mines (DGSM).'}
                  {selectedCountry === 'Ethiopia' && 'Under Mining Operations Proclamation No. 678/2010, apply to Ministry of Mines (MoM).'}
                  {selectedCountry === 'Somalia' && 'Under Somali Mineral Resources Law, register with Ministry of Petroleum & Mineral Resources (MPMR).'}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-500 font-semibold border border-amber-500/30 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> 30-60 Days Process
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 font-semibold border border-emerald-500/30 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5" /> Prescribed Cadastral Fees
                </span>
              </div>
            </div>

            {/* Step-by-Step Workflow */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className={`p-4 rounded-xl border space-y-2 relative ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between text-xs font-bold text-amber-500">
                  <span>STEP 01</span>
                  <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Cadastre Account</span>
                </div>
                <h4 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Online Portal & Tax Registration</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Create an account on the national mining portal and link your company incorporation certificate, TIN, and Tax Compliance Certificate.
                </p>
              </div>

              <div className={`p-4 rounded-xl border space-y-2 relative ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between text-xs font-bold text-amber-500">
                  <span>STEP 02</span>
                  <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Site Polygon</span>
                </div>
                <h4 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Georeferencing & Cadastral Boundary</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Submit exact GPS polygon coordinates mapped by a licensed surveyor to confirm unencumbered land status.
                </p>
              </div>

              <div className={`p-4 rounded-xl border space-y-2 relative ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between text-xs font-bold text-amber-500">
                  <span>STEP 03</span>
                  <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Environmental Permit</span>
                </div>
                <h4 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>EIA Environmental Impact Clearance</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Conduct Environmental & Social Impact Assessment (ESIA) and secure NEMA / NEMC environmental clearance license.
                </p>
              </div>

              <div className={`p-4 rounded-xl border space-y-2 relative ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between text-xs font-bold text-amber-500">
                  <span>STEP 04</span>
                  <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Local Content</span>
                </div>
                <h4 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Landowner Consent & Community Agreement</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Execute written landowner lease agreements and Community Development Agreement (CDA) specifying employment quotas.
                </p>
              </div>

              <div className={`p-4 rounded-xl border space-y-2 relative ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between text-xs font-bold text-amber-500">
                  <span>STEP 05</span>
                  <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Board Review</span>
                </div>
                <h4 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Mineral Rights Board Approval</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Submit formal technical feasibility report and mine closure plan for Mining Rights Board review.
                </p>
              </div>

              <div className={`p-4 rounded-xl border space-y-2 relative ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between text-xs font-bold text-amber-500">
                  <span>STEP 06</span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">Permit Grant</span>
                </div>
                <h4 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Official License Certificate</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Pay annual ground rent fees and receive your verified Mining License Certificate with digital QR code!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEALER LICENSE GUIDANCE */}
      {activeTab === 'dealer' && (
        <div className="space-y-6">
          {/* Main Title & Action Header */}
          <div className={`p-6 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'
          }`}>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-black uppercase tracking-widest text-amber-500 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                  {selectedCountry} Mining Act Compliance
                </span>
              </div>
              <h3 className={`text-xl sm:text-2xl font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <Award className="w-6 h-6 text-amber-500" />
                <span>Register as a Mineral & Gem Dealer in {selectedCountry}</span>
              </h3>
              <p className={`text-xs sm:text-sm mt-1 max-w-2xl ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                Select your intended trade tier, calculate statutory government cadastral fees, verify compliance prerequisites, and launch your official dealer application.
              </p>
            </div>

            <button
              onClick={() => onOpenDealerModal?.()}
              className="px-5 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shrink-0 border border-amber-300"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Launch Dealer Registration Form</span>
            </button>
          </div>

          {/* Step 1: Interactive Dealer Permit Category Selector */}
          <div className="space-y-3">
            <h4 className={`text-sm font-extrabold uppercase tracking-wider flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <span>1. Choose Dealer License Category</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  id: 'tier1',
                  name: 'Class A: Gemstone & Mineral Exporter',
                  icon: Gem,
                  badge: 'Global Export',
                  desc: 'International export rights for rough/cut gems, tanzanite, tsavorite, sapphires & industrial minerals.',
                },
                {
                  id: 'tier2',
                  name: 'Class B: Lapidary & Processing Permit',
                  icon: Wrench,
                  badge: 'Tax Incentive',
                  desc: 'Cutting, faceting, polishing & lab testing. Qualifies for 1% discounted state royalty rate.',
                },
                {
                  id: 'tier3',
                  name: 'Class C: Precious Metals Exchange',
                  icon: DollarSign,
                  badge: 'Bullion Trade',
                  desc: 'Gold, silver, platinum buying & bullion refining with central bank & tax clearance.',
                },
                {
                  id: 'tier4',
                  name: 'Class D: Artisanal Broker Permit',
                  icon: Store,
                  badge: 'Local Trade',
                  desc: 'Regional mineral buyer permit for purchasing directly from artisanal mining cooperatives.',
                },
              ].map((tier) => {
                const isSelected = dealerCategory === tier.id;
                const IconComponent = tier.icon;
                return (
                  <div
                    key={tier.id}
                    onClick={() => setDealerCategory(tier.id as any)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 shadow-xl ring-2 ring-amber-500/30'
                        : isDark
                        ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className={`p-2 rounded-xl ${isSelected ? 'bg-amber-500 text-slate-950 font-bold' : isDark ? 'bg-slate-800 text-amber-400' : 'bg-amber-100 text-amber-800'}`}>
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                          isSelected ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {tier.badge}
                        </span>
                      </div>
                      <h5 className={`text-sm font-bold leading-tight ${isSelected ? 'text-amber-400' : isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                        {tier.name}
                      </h5>
                      <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {tier.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-bold">
                      <span className={isSelected ? 'text-amber-400' : 'text-slate-500'}>
                        {isSelected ? 'Selected Category' : 'Click to Select'}
                      </span>
                      <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-amber-400 translate-x-1' : 'text-slate-500'} transition-transform`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Interactive Fee & Financial Bond Calculator */}
          <div className={`p-6 rounded-2xl border shadow-xl ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'}`}>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Calculator className="w-5 h-5 text-amber-500" />
              <h4 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Interactive {selectedCountry} Dealer Fee & Capital Calculator
              </h4>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Sliders Input Column */}
              <div className="lg:col-span-7 space-y-5">
                {/* Turnover Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className={`font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Estimated Annual Mineral Trade Volume
                    </label>
                    <span className="font-mono font-black text-amber-400 text-sm bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
                      ${annualTurnoverUsd.toLocaleString()} USD
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="1000000"
                    step="10000"
                    value={annualTurnoverUsd}
                    onChange={(e) => setAnnualTurnoverUsd(Number(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-950 rounded-lg cursor-pointer h-2"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>$10,000</span>
                    <span>$500,000</span>
                    <span>$1,000,000+</span>
                  </div>
                </div>

                {/* Showroom / Office Branches Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className={`font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Number of Physical Showrooms / Buying Offices
                    </label>
                    <span className="font-mono font-black text-amber-400 text-sm bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
                      {branchesCount} {branchesCount === 1 ? 'Location' : 'Locations'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={branchesCount}
                    onChange={(e) => setBranchesCount(Number(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-950 rounded-lg cursor-pointer h-2"
                  />
                </div>
              </div>

              {/* Calculated Results Summary Panel */}
              <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-3 ${
                isDark ? 'bg-slate-950 border-amber-500/30' : 'bg-amber-50/60 border-amber-200'
              }`}>
                <div className="text-xs font-bold text-amber-500 uppercase tracking-wider flex items-center justify-between border-b border-amber-500/20 pb-2">
                  <span>{currentCalc.title}</span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-bold">
                    {currentCalc.badge}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="text-[11px] text-slate-400">Statutory License Fee</div>
                    <div className="text-base font-black text-amber-400 font-mono">
                      KES {currentCalc.baseFeeKes.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      (~${currentCalc.baseFeeUsd.toLocaleString()} USD)
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] text-slate-400">Security Capital Bond</div>
                    <div className="text-base font-black text-emerald-400 font-mono">
                      ${currentCalc.bondUsd.toLocaleString()} USD
                    </div>
                    <div className="text-[10px] text-slate-500">Refundable / Bank Guarantee</div>
                  </div>
                </div>

                <div className="border-t border-amber-500/20 pt-2 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-400">Royalty Assessment:</span>
                    <span className="font-bold text-amber-400">{currentCalc.royaltyRate}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-400">Processing Timeframe:</span>
                    <span className="font-bold text-emerald-400">{currentCalc.timeframeDays}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-400">Issuing Authority:</span>
                    <span className="font-bold text-slate-200 text-[11px]">{currentCalc.authority}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Interactive Prerequisites & Requirements Readiness Checklist */}
          <div className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <h4 className={`text-base font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                  <span>Interactive Dealer Prerequisite Document Checklist</span>
                </h4>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Check off the documents you have prepared to evaluate your registration readiness.
                </p>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-bold text-amber-400">{dealerDocsChecked} of {dealerDocKeys.length} Ready</div>
                  <div className="text-[10px] text-slate-500 font-extrabold">{dealerReadinessPercent}% Complete</div>
                </div>
                <div className="w-12 h-12 rounded-full border-2 border-amber-500 flex items-center justify-center font-black text-xs text-amber-400 bg-amber-500/10">
                  {dealerReadinessPercent}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { key: 'inc', label: 'Company Certificate of Incorporation (CR12)', desc: 'Official BRELA / BRS registration with director shares' },
                { key: 'tax', label: 'Valid Tax Compliance Certificate (TCC)', desc: 'Issued by KRA / TRA / URA in good standing' },
                { key: 'id', label: 'Director ID / Passport & Good Conduct', desc: 'National ID or Passport plus CID Police Clearance' },
                { key: 'bank', label: 'Bank Financial Statement ($20,000+ Liquid)', desc: 'Proves financial capability to operate mineral purchasing' },
                { key: 'premise', label: 'Physical Office / Showroom Lease', desc: 'Secure premises for mineral storage, vault & inspection' },
                { key: 'nema', label: 'NEMA Environmental Health Clearance', desc: 'Safety and environmental clearance permit for lapidary' },
              ].map((doc) => {
                const isChecked = !!dealerChecklist[doc.key];
                return (
                  <div
                    key={doc.key}
                    onClick={() => toggleDealerDoc(doc.key)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                      isChecked
                        ? 'bg-amber-500/10 border-amber-500/40 shadow-md'
                        : isDark
                        ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="mt-0.5 text-amber-400 shrink-0">
                      {isChecked ? (
                        <CheckSquare className="w-5 h-5 text-amber-400" />
                      ) : (
                        <Square className={`w-5 h-5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
                      )}
                    </div>
                    <div>
                      <div className={`text-xs font-bold leading-snug ${isChecked ? 'text-amber-400' : isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {doc.label}
                      </div>
                      <div className={`text-[11px] mt-0.5 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {doc.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Call to Action */}
            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Need assistance with dealer licensing or tax clearance? Contact the Maliasili compliance advisor team.</span>
              </div>

              <button
                onClick={() => onOpenDealerModal?.()}
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl shadow-lg text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
              >
                <span>Submit Dealer Profile Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ARTISANAL PERMITS */}
      {activeTab === 'artisanal' && (
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'}`}>
            <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <Building className="w-5 h-5 text-amber-500" />
              <span>Artisanal Mining Permit & Cooperative Registration ({selectedCountry})</span>
            </h3>

            <p className={`text-xs sm:text-sm mb-6 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Artisanal miners must form registered cooperative societies to obtain designated Artisanal Mining Zone (AMZ) access permits.
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: EXPORT PERMIT & ROYALTIES */}
      {activeTab === 'export' && (
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'}`}>
            <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <FileCheck className="w-5 h-5 text-amber-500" />
              <span>State Royalty Rates for {selectedCountry}</span>
            </h3>

            <div className={`p-4 rounded-xl border space-y-2 text-xs font-mono ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Raw Gemstones (Tanzanite, Ruby, Sapphire, Opal)</span>
                <span className="text-amber-500 font-bold">{selectedCountry === 'Tanzania' ? '6% + 1% Inspection' : '5% Gross Value'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Cut & Polished Gems (In-Country Lapidary)</span>
                <span className="text-emerald-400 font-bold">1% Discounted Incentive</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Precious Metals (Gold, Platinum)</span>
                <span className="text-amber-500 font-bold">5% Gross Value</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LICENSES CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className={`p-6 rounded-2xl border space-y-4 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'}`}>
          <h3 className={`text-lg font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <FileText className="w-5 h-5 text-amber-500" />
            <span>Mandatory Licenses Checklist ({selectedCountry})</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {countryLicenses.map((license) => {
              const isChecked = !!checkedLicenses[license.id];
              return (
                <div
                  key={license.id}
                  onClick={() => toggleLicense(license.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                    isChecked
                      ? 'bg-amber-500/10 border-amber-500/40 shadow-md'
                      : isDark
                      ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="mt-0.5 text-amber-500">
                    {isChecked ? <CheckSquare className="w-5 h-5" /> : <Square className={`w-5 h-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{license.name}</h4>
                      {license.required && (
                        <span className="text-[10px] bg-rose-500/15 text-rose-500 px-2 py-0.5 rounded font-semibold border border-rose-500/20">
                          Mandatory
                        </span>
                      )}
                    </div>
                    <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{license.description}</p>
                    <div className={`flex items-center gap-3 text-[11px] pt-1 font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span>Agency: <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>{license.agency}</strong></span>
                      <span>Validity: <strong className="text-amber-500">{license.validity}</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
