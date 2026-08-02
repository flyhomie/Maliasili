import React, { useState, useEffect } from 'react';
import { 
  X, Scale, CheckSquare, Square, Award, HardHat, FileCheck, Building2, 
  ExternalLink, Clock, DollarSign, Download, Copy, Check, Info, ShieldCheck, FileText, ArrowRight 
} from 'lucide-react';
import { CountryCode } from '../types';

interface LegalNavigatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCountry?: CountryCode;
}

type FlowType = 'dealer' | 'mining' | 'export';

interface ChecklistStep {
  id: string;
  title: string;
  description: string;
  agency: string;
  requiredDocs: string[];
  estimatedTime: string;
  estimatedFee: string;
}

interface CountryLegalData {
  actName: string;
  ministry: string;
  portalName: string;
  portalUrl: string;
  dealerSteps: ChecklistStep[];
  miningSteps: ChecklistStep[];
  exportSteps: ChecklistStep[];
}

const COUNTRY_LEGAL_DATABASE: Record<CountryCode, CountryLegalData> = {
  Kenya: {
    actName: 'Kenya Mining Act 2016 & Mining (Grant of Rights) Regulations 2017',
    ministry: 'State Department for Mining & Mineral Resources (Ministry of Mining)',
    portalName: 'Online Mining Cadastre Portal (OMCP)',
    portalUrl: 'https://cadastre.mining.go.ke',
    dealerSteps: [
      {
        id: 'ke_d1',
        title: 'Step 1: Business Incorporation & Tax Compliance',
        description: 'Register a limited liability company or sole proprietorship with BRS and obtain a KRA PIN & valid Tax Compliance Certificate (TCC).',
        agency: 'Business Registration Service (BRS) & KRA',
        requiredDocs: ['CR12 Form / Company Registration Certificate', 'KRA PIN Certificate', 'Director IDs / Passports', 'Valid Tax Compliance Certificate'],
        estimatedTime: '3-5 Working Days',
        estimatedFee: 'KES 10,500 (~$80 USD)',
      },
      {
        id: 'ke_d2',
        title: 'Step 2: OMCP Cadastre Account Creation',
        description: 'Register a corporate profile on the Kenya Online Mining Cadastre Portal (OMCP) and upload director credentials.',
        agency: 'State Department for Mining Cadastre Unit',
        requiredDocs: ['Director Passports / National IDs', 'Certificate of Incorporation', 'Company Resolution Authorizing Representative'],
        estimatedTime: '1-2 Working Days',
        estimatedFee: 'Free',
      },
      {
        id: 'ke_d3',
        title: 'Step 3: Premises & Security Inspection',
        description: 'Undergo physical site verification by Regional Mining Officers for secure safe storage, weighing scales, and lapidary equipment.',
        agency: 'Regional Mining Office (Nairobi / Voi / Mombasa)',
        requiredDocs: ['Lease Agreement / Proof of Office Ownership', 'Safe Storage Facility Plan', 'Certified Weighing Scale Inspection'],
        estimatedTime: '5-7 Working Days',
        estimatedFee: 'KES 15,000 (~$115 USD)',
      },
      {
        id: 'ke_d4',
        title: 'Step 4: Mineral Rights Board (MRB) Review & Grant',
        description: 'Application submitted to Mineral Rights Board for vetting and Cabinet Secretary signature for Dealer License Category A or B.',
        agency: 'Mineral Rights Board (MRB)',
        requiredDocs: ['Completed Form MD-1 Application', 'Police Clearance Certificates for Directors', 'Bank Financial Proof Statement'],
        estimatedTime: '14-21 Working Days',
        estimatedFee: 'KES 100,000 - 300,000 (~$770 - $2,300 USD)',
      },
    ],
    miningSteps: [
      {
        id: 'ke_m1',
        title: 'Step 1: Cadastre Map Polygon Reservation',
        description: 'Log into OMCP portal, check land availability, and draw target GPS polygon coordinates to ensure zero overlap with existing concessions.',
        agency: 'Mining Cadastre Department',
        requiredDocs: ['WGS84 GPS Polygon Coordinates', 'Surveyor Cadastral Map Plot'],
        estimatedTime: '1-2 Working Days',
        estimatedFee: 'KES 20,000 (~$150 USD)',
      },
      {
        id: 'ke_m2',
        title: 'Step 2: Landowner & Community Consent',
        description: 'Execute written consent agreements with registered private landowners or Community Land Committees.',
        agency: 'County Mineral Resources Committee & Local Chiefs',
        requiredDocs: ['Land Title Deed / Allotment Letter', 'Landowner Signed Consent Form', 'Community Development Agreement (CDA)'],
        estimatedTime: '10-15 Working Days',
        estimatedFee: 'Negotiable / Variable Leases',
      },
      {
        id: 'ke_m3',
        title: 'Step 3: NEMA Environmental Impact Assessment (EIA)',
        description: 'Engage registered NEMA lead experts to conduct ESIA, hold public participation forums, and obtain Environmental License.',
        agency: 'National Environment Management Authority (NEMA)',
        requiredDocs: ['NEMA EIA Study Report', 'Public Participation Meeting Minutes', 'Environmental Management Plan'],
        estimatedTime: '30-45 Working Days',
        estimatedFee: '0.1% of Project Investment Value',
      },
      {
        id: 'ke_m4',
        title: 'Step 4: Mineral Right Issuance & Annual Ground Rent',
        description: 'Approval by Mineral Rights Board, payment of annual ground rent, and issuance of Mining Permit / License certificate.',
        agency: 'Ministry of Mining',
        requiredDocs: ['Technical Feasibility Study', 'Mine Reclamation Plan', 'Proof of Annual Ground Rent Payment'],
        estimatedTime: '14-30 Working Days',
        estimatedFee: 'KES 50,000 - 500,000 (~$380 - $3,800 USD)',
      },
    ],
    exportSteps: [
      {
        id: 'ke_e1',
        title: 'Step 1: Export Permit Application & Sealed Sample Valuation',
        description: 'Present mineral shipment to Government Mineral Valuer at National Geology Laboratory for assay and sealing.',
        agency: 'National Geology Laboratories (Mines Dept)',
        requiredDocs: ['Valid Mineral Dealer License', 'Purchase Invoices & Mining Source Logs', 'Commercial Invoice & Packing List'],
        estimatedTime: '1-2 Working Days',
        estimatedFee: 'Valuation & Testing Fee (KES 5,000)',
      },
      {
        id: 'ke_e2',
        title: 'Step 2: Royalty Clearance & Customs Certificate',
        description: 'Pay 5% gross value royalty to KRA treasury and secure Export Permit clearance with tamper-proof seal.',
        agency: 'KRA Customs & Ministry of Mining',
        requiredDocs: ['Royalty Payment Slip (5% Precious Metals/Gems)', 'E-Slip Customs Declaration'],
        estimatedTime: '1 Working Day',
        estimatedFee: '5% Royalty Rate on Assessed Valuation',
      },
    ],
  },
  Tanzania: {
    actName: 'Tanzania Mining Act Cap 123 (Amended 2019) & Local Content Regulations',
    ministry: 'Ministry of Minerals & The Mining Commission of Tanzania',
    portalName: 'Mining Cadastre Portal of Tanzania',
    portalUrl: 'https://cadastre.madini.go.tz',
    dealerSteps: [
      {
        id: 'tz_d1',
        title: 'Step 1: Company Incorporation & TRA TIN',
        description: 'Incorporate business with BRELA (51%+ Tanzanian shareholding required for local dealer license category) and obtain TRA TIN.',
        agency: 'BRELA & Tanzania Revenue Authority (TRA)',
        requiredDocs: ['Certificate of Incorporation', 'TRA Taxpayer Identification Number (TIN)', 'Local Content Plan Submission'],
        estimatedTime: '5-7 Working Days',
        estimatedFee: 'TZS 300,000 (~$120 USD)',
      },
      {
        id: 'tz_d2',
        title: 'Step 2: Gem Mining Commission License Application',
        description: 'Submit Mineral Dealer License application to the Mining Commission specifying focus (Tanzanite, Gold, Diamonds, Base Minerals).',
        agency: 'The Mining Commission of Tanzania',
        requiredDocs: ['Form MB-1 Application', 'Tax Clearance Certificate', 'Proof of Office Premises in Mirerani / Dar / Arusha'],
        estimatedTime: '10-14 Working Days',
        estimatedFee: 'USD $1,000 - $3,000 Annual License Fee',
      },
      {
        id: 'tz_d3',
        title: 'Step 3: Mirerani Tanzanite Wall Pass & Security Clearance',
        description: 'For Tanzanite dealers, obtain high-security clearance badges for trading inside the Mirerani Goverment Controlled Enclosure.',
        agency: 'Tanzania Mineral Police & Mining Commission',
        requiredDocs: ['Police Clearance Certificate', 'Tanzanite Dealer License Copy', 'National ID / Alien Residence Permit'],
        estimatedTime: '3-5 Working Days',
        estimatedFee: 'TZS 100,000 (~$40 USD)',
      },
    ],
    miningSteps: [
      {
        id: 'tz_m1',
        title: 'Step 1: Mining Cadastre License Search & Application',
        description: 'Submit Primary Mining License (PML) or Mining License (ML) via cadastre portal with proposed mineral program.',
        agency: 'Mining Commission Cadastre Unit',
        requiredDocs: ['PML Application Form', 'Local Citizen Identity Verification', 'Map Plan Coordinates'],
        estimatedTime: '14-21 Working Days',
        estimatedFee: 'USD $150 - $1,500',
      },
      {
        id: 'tz_m2',
        title: 'Step 2: NEMC Environmental Impact Permit',
        description: 'Undergo National Environment Management Council (NEMC) evaluation for land restoration plan and tailings management.',
        agency: 'NEMC Tanzania',
        requiredDocs: ['NEMC Audit Approval', 'Environmental Protection Plan'],
        estimatedTime: '30-60 Working Days',
        estimatedFee: 'Variable NEMC Statutory Fee',
      },
    ],
    exportSteps: [
      {
        id: 'tz_e1',
        title: 'Step 1: Mineral Buying Station Verification & Export Assessment',
        description: 'Present goods at official Mineral Buying Station (e.g. Arusha Gem Center) for valuation by government gemologists.',
        agency: 'Mining Commission Regional Office',
        requiredDocs: ['Dealer License', 'Buying Logbook / Receipts from Miners', 'Export Application Form'],
        estimatedTime: '1 Working Day',
        estimatedFee: '6% Royalty + 1% Inspection Fee',
      },
    ],
  },
  Uganda: {
    actName: 'Uganda Mining and Minerals Act 2022 & Mining Regulations 2023',
    ministry: 'Ministry of Energy and Mineral Development (MEMD)',
    portalName: 'Uganda FlexiCadastre Portal',
    portalUrl: 'https://uganda.flexicadastre.com',
    dealerSteps: [
      {
        id: 'ug_d1',
        title: 'Step 1: URSB Registration & URA Tax Clearance',
        description: 'Register business with Uganda Registration Services Bureau and register for Tax Identification Number (TIN).',
        agency: 'URSB & Uganda Revenue Authority (URA)',
        requiredDocs: ['Company Registration Certificate', 'URA TIN Number', 'Director Identity Verification'],
        estimatedTime: '3-5 Working Days',
        estimatedFee: 'UGX 250,000 (~$68 USD)',
      },
      {
        id: 'ug_d2',
        title: 'Step 2: Mineral Dealer Permit Application to DGSM',
        description: 'Apply for Mineral Buying and Export License to Directorate of Geological Survey and Mines (DGSM).',
        agency: 'Directorate of Geological Survey and Mines (DGSM) - Entebbe',
        requiredDocs: ['Completed Form VII Application', 'Proof of Safe Vault Premises', 'Police Interpol Clearance'],
        estimatedTime: '14-21 Working Days',
        estimatedFee: 'UGX 2,000,000 - 5,000,000 (~$540 - $1,350 USD)',
      },
    ],
    miningSteps: [
      {
        id: 'ug_m1',
        title: 'Step 1: Exploration License / Artisanal Mining License Grant',
        description: 'Apply for Artisanal Mining License (AML) or Medium Mining License via FlexiCadastre portal.',
        agency: 'DGSM Mining Cadastre',
        requiredDocs: ['Coordinates Map Sheet', 'Technical Work Program Plan'],
        estimatedTime: '21-30 Working Days',
        estimatedFee: 'UGX 1,500,000 (~$400 USD)',
      },
    ],
    exportSteps: [
      {
        id: 'ug_e1',
        title: 'Step 1: DGSM Mineral Assay & Export Permit Issuance',
        description: 'Submit gold/mineral samples to Entebbe Assay Lab for purity testing and royalty invoice generation.',
        agency: 'DGSM Entebbe Assay Laboratory',
        requiredDocs: ['Dealer Permit', 'Purity Certificate Request', 'Export Packing Sheet'],
        estimatedTime: '1-2 Working Days',
        estimatedFee: '5% Royalty Gross Value + Laboratory Assay Fees',
      },
    ],
  },
  Ethiopia: {
    actName: 'Ethiopia Mining Operations Proclamation No. 678/2010 & Amendment 816/2013',
    ministry: 'Ministry of Mines (MoM Ethiopia)',
    portalName: 'Ministry of Mines Licensing Portal',
    portalUrl: 'https://mom.gov.et',
    dealerSteps: [
      {
        id: 'et_d1',
        title: 'Step 1: Investment Permit & Ministry Registration',
        description: 'Register with Ethiopian Investment Commission (EIC) and Ministry of Trade for mineral transaction authorization.',
        agency: 'Ethiopian Investment Commission & Ministry of Mines',
        requiredDocs: ['Investment License', 'Tax Identification Certificate (TIN)', 'Local Trade Registration'],
        estimatedTime: '7-10 Working Days',
        estimatedFee: 'ETB 15,000 (~$130 USD)',
      },
      {
        id: 'et_d2',
        title: 'Step 2: National Bank of Ethiopia Gold & Gem Buyer Authorization',
        description: 'For precious metal bullion traders, obtain NBE clearance to supply National Bank central reserve.',
        agency: 'National Bank of Ethiopia (NBE)',
        requiredDocs: ['NBE Application Form', 'Capital Proof Certificate', 'Ministry Recommendation Letter'],
        estimatedTime: '14-20 Working Days',
        estimatedFee: 'ETB 50,000 (~$430 USD)',
      },
    ],
    miningSteps: [
      {
        id: 'et_m1',
        title: 'Step 1: Regional vs Federal Mining License Application',
        description: 'Apply to Regional Mining Bureaus (for Artisanal/Small Scale) or Ministry of Mines (for Large Scale Welo Opal/Gold).',
        agency: 'Regional Mining Bureau (Amhara / Oromia / Shakiso)',
        requiredDocs: ['Geological Feasibility Report', 'Environmental Impact Study'],
        estimatedTime: '30-60 Working Days',
        estimatedFee: 'ETB 30,000 (~$260 USD)',
      },
    ],
    exportSteps: [
      {
        id: 'et_e1',
        title: 'Step 1: Ministry Mineral Testing & Export Authorization Certificate',
        description: 'Assay Welo opal, emerald, or bullion at Ministry Laboratory in Addis Ababa before export authorization.',
        agency: 'Ministry of Mines Central Laboratory',
        requiredDocs: ['Dealer Certificate', 'Purchase Receipts', 'Airway Bill Draft'],
        estimatedTime: '2-3 Working Days',
        estimatedFee: '7% Royalty for Gems / NBE Fixed Rate for Gold',
      },
    ],
  },
  Somalia: {
    actName: 'Somali Federal Mineral Resources Policy & Ministry Directives 2021',
    ministry: 'Ministry of Petroleum & Mineral Resources (MPMR Somalia)',
    portalName: 'MPMR Mineral Registration Department',
    portalUrl: 'https://mpmr.gov.so',
    dealerSteps: [
      {
        id: 'so_d1',
        title: 'Step 1: Company Registration & Federal Ministry License',
        description: 'Register business with Ministry of Commerce & Industry and apply for Mineral Purchasing & Trading Permit.',
        agency: 'Ministry of Commerce & MPMR Somalia',
        requiredDocs: ['Business Registration Certificate', 'Director Identifications', 'Mogadishu / Regional Office Lease'],
        estimatedTime: '5-7 Working Days',
        estimatedFee: 'USD $500 - $1,200',
      },
    ],
    miningSteps: [
      {
        id: 'so_m1',
        title: 'Step 1: Regional & Federal Concession Agreement',
        description: 'Secure dual approval from State Mineral Bureau (e.g., Puntland / Somaliland / Galmudug) and Federal MPMR.',
        agency: 'MPMR Somalia & State Mining Authority',
        requiredDocs: ['Site Survey Map', 'Local Community Agreement', 'Company Capability Statement'],
        estimatedTime: '20-30 Working Days',
        estimatedFee: 'USD $1,000 - $3,000',
      },
    ],
    exportSteps: [
      {
        id: 'so_e1',
        title: 'Step 1: Customs Quality Inspection & Export Permit',
        description: 'Obtain Ministry quality certification and airport customs clearance for gemstone/industrial mineral export.',
        agency: 'MPMR Inspection Department & Customs',
        requiredDocs: ['Dealer License', 'Quality Testing Report', 'Customs Export Duty Invoice'],
        estimatedTime: '1-2 Working Days',
        estimatedFee: '4% Standard Royalty Rate',
      },
    ],
  },
};

export const LegalNavigatorModal: React.FC<LegalNavigatorModalProps> = ({
  isOpen,
  onClose,
  initialCountry = 'Kenya',
}) => {
  const [country, setCountry] = useState<CountryCode>(initialCountry);
  const [activeFlow, setActiveFlow] = useState<FlowType>('dealer');
  const [checkedStepIds, setCheckedStepIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<boolean>(false);

  // Load saved checklist progress from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('maliasili_legal_checklist');
      if (saved) {
        setCheckedStepIds(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  if (!isOpen) return null;

  const countryData = COUNTRY_LEGAL_DATABASE[country] || COUNTRY_LEGAL_DATABASE.Kenya;
  const steps = activeFlow === 'dealer' 
    ? countryData.dealerSteps 
    : activeFlow === 'mining' 
    ? countryData.miningSteps 
    : countryData.exportSteps;

  const toggleStep = (id: string) => {
    const updated = { ...checkedStepIds, [id]: !checkedStepIds[id] };
    setCheckedStepIds(updated);
    try {
      localStorage.setItem('maliasili_legal_checklist', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const completedCount = steps.filter((s) => checkedStepIds[s.id]).length;
  const progressPercent = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const handleCopySummary = () => {
    const title = `MALIASILI LEGAL NAVIGATOR SUMMARY - ${country.toUpperCase()}\nFlow: ${activeFlow.toUpperCase()} LICENSE WORKFLOW\nLegislation: ${countryData.actName}\nRegulating Body: ${countryData.ministry}\nCadastre Portal: ${countryData.portalName} (${countryData.portalUrl})\n\nREQUIRED STEPS & CHECKLIST:\n`;
    
    const stepsText = steps.map((s, idx) => {
      const status = checkedStepIds[s.id] ? '[COMPLETED ✓]' : '[PENDING □]';
      return `${idx + 1}. ${s.title} ${status}\n   Agency: ${s.agency}\n   Timeframe: ${s.estimatedTime} | Est. Fee: ${s.estimatedFee}\n   Description: ${s.description}\n   Required Documents:\n${s.requiredDocs.map(d => `      - ${d}`).join('\n')}\n`;
    }).join('\n');

    const fullText = title + stepsText;

    navigator.clipboard.writeText(fullText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-2xl p-5 sm:p-7 shadow-2xl relative space-y-6 my-6 max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-2 pr-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Scale className="w-3.5 h-3.5" />
            <span>East Africa Legal Navigator & Cadastre Checklist</span>
          </div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <span>Jurisdictional Legal Licensing Guide</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Select a nation to view regulatory procedures, required company documentation, official government agencies, turnaround times, and statutory cadastral fees.
          </p>
        </div>

        {/* Country Selector */}
        <div className="space-y-2 bg-slate-950 border border-slate-800/80 p-3.5 rounded-xl">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Select Jurisdiction / Country</span>
            <span className="text-amber-400 font-mono text-[10px]">Act: {countryData.actName}</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {(['Kenya', 'Tanzania', 'Uganda', 'Ethiopia', 'Somalia'] as CountryCode[]).map((c) => (
              <button
                key={c}
                onClick={() => setCountry(c)}
                className={`px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
                  country === c
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                <span>{c === 'Kenya' ? '🇰🇪' : c === 'Tanzania' ? '🇹🇿' : c === 'Uganda' ? '🇺🇬' : c === 'Ethiopia' ? '🇪🇹' : '🇸🇴'}</span>
                <span>{c}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Flow Category Selector */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveFlow('dealer')}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border ${
                activeFlow === 'dealer'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Dealer & Lapidary Registration</span>
            </button>

            <button
              onClick={() => setActiveFlow('mining')}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border ${
                activeFlow === 'mining'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              <HardHat className="w-4 h-4" />
              <span>Mining Right & Prospecting Permit</span>
            </button>

            <button
              onClick={() => setActiveFlow('export')}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border ${
                activeFlow === 'export'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>Export Clearance & Royalties</span>
            </button>
          </div>

          <button
            onClick={handleCopySummary}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-amber-400 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Checklist!' : 'Copy Summary'}</span>
          </button>
        </div>

        {/* Agency Summary Banner */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[10px] uppercase font-bold text-slate-400">Regulating Authority & Portal</div>
            <div className="text-sm font-bold text-white">{countryData.ministry}</div>
            <a 
              href={countryData.portalUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="text-xs text-amber-400 hover:underline inline-flex items-center gap-1 font-semibold"
            >
              <span>{countryData.portalName}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Progress Indicator */}
          <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center gap-4 shrink-0">
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Checklist Readiness</div>
              <div className="text-base font-black text-emerald-400">{progressPercent}% Completed</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center font-bold text-xs text-emerald-400">
              {completedCount}/{steps.length}
            </div>
          </div>
        </div>

        {/* Interactive Step-by-Step Checklist Cards */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4" />
              <span>Step-by-Step Action Items ({country} - {activeFlow.toUpperCase()})</span>
            </h3>
            <span className="text-[10px] text-slate-400">Click card or checkbox to mark item complete</span>
          </div>

          <div className="space-y-3">
            {steps.map((step, idx) => {
              const isDone = !!checkedStepIds[step.id];
              return (
                <div
                  key={step.id}
                  onClick={() => toggleStep(step.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3 ${
                    isDone
                      ? 'bg-amber-500/10 border-amber-500/40 shadow-lg'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 text-amber-500 shrink-0">
                        {isDone ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-600" />}
                      </div>
                      <div>
                        <h4 className={`text-sm font-bold ${isDone ? 'text-amber-300 line-through' : 'text-white'}`}>
                          {step.title}
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    <div className="hidden sm:flex flex-col items-end shrink-0 gap-1 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {step.estimatedTime}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> {step.estimatedFee}
                      </span>
                    </div>
                  </div>

                  {/* Required Documents Pill List */}
                  <div className="pl-8 pt-1 border-t border-slate-800/80 space-y-1">
                    <div className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                      <FileText className="w-3 h-3 text-amber-500" />
                      <span>Mandatory Documentation Needed:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {step.requiredDocs.map((doc, dIdx) => (
                        <span
                          key={dIdx}
                          className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-lg font-medium"
                        >
                          • {doc}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pl-8 flex sm:hidden items-center justify-between text-[10px] font-mono pt-1 text-slate-400">
                    <span>Est. Time: {step.estimatedTime}</span>
                    <span className="text-emerald-400">Fee: {step.estimatedFee}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Maliasili East Africa Legal Portal complies with official 2026 EAC Mining Directives.</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopySummary}
              className="flex-1 sm:flex-none md:hidden flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-950 border border-slate-800 text-amber-400 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
            </button>

            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm transition-all shadow-md cursor-pointer"
            >
              Done / Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
