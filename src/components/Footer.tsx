import React from 'react';
import { Gem, Mail, ShieldCheck, FileText, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-amber-500/20 text-slate-400 text-xs py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Brand Column */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center text-slate-950 font-bold shadow-md">
              <Gem className="w-5 h-5 text-slate-950" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black text-white tracking-tight flex items-center gap-1">
                <span>MALIASILI</span>
                <span className="text-sm">🦁</span>
              </span>
              <span className="text-[9px] font-extrabold text-amber-400 tracking-wider">MINERAL & GEM SAFARI</span>
            </div>
          </div>
          <p className="text-slate-400 leading-relaxed">
            East Africa's premier Mineral & Gemstone Safari Cadastre. Interactive spatial mapping, verified dealer directory, and trade compliance.
          </p>
        </div>

        {/* Contact & Sources */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Data Sources & Cadastre</h4>
          <p className="text-slate-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-500" />
            <span>National Geology Data Centre (NGDC) • Mining Cadastre Portal</span>
          </p>
          <p className="text-slate-400 flex items-center gap-1.5 pt-1">
            <Mail className="w-3.5 h-3.5 text-amber-500" />
            <span>info@maliasili.co.ke</span>
          </p>
        </div>

        {/* Legal & Standards */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Compliance & Standards</h4>
          <p className="text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Mining Act 2016 Compliant • Kimberley Process Certified</span>
          </p>
          <p className="text-slate-400 flex items-center gap-1.5 pt-1">
            <FileText className="w-3.5 h-3.5 text-amber-500" />
            <span>National Environment Management Authority (NEMA) Registered</span>
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-slate-900 text-center text-slate-500">
        <p>&copy; 2026 Maliasili Mineral & Gemstone Safari Cadastre. All rights reserved.</p>
      </div>
    </footer>
  );
};
