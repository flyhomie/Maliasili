import React from 'react';
import { BarChart3, TrendingUp, Gem, MapPin, PieChart, Layers } from 'lucide-react';
import { REGION_STATS } from '../data/defaultData';

export const AnalyticsView: React.FC = () => {
  const maxValue = Math.max(...REGION_STATS.map((c) => c.valueMillions));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-amber-400" />
            <span>East Africa Mineral Market Analytics</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Regional deposit concentration, estimated resource valuations, and regional mineral production shares across Kenya, Tanzania, Uganda, Ethiopia, and Somalia.
          </p>
        </div>

        {/* Global Summary Badge */}
        <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">East Africa Estimated Mineral Wealth</div>
            <div className="text-xl font-black text-emerald-400">$18.20 Billion USD</div>
          </div>
        </div>
      </div>

      {/* Grid: Top Regions Bar Chart + Value Distribution Pie Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Mining Regions Breakdown */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-400" />
              <span>Top East African Mining Hubs by Valuation</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Valuation in $ Millions</span>
          </div>

          <div className="space-y-4">
            {REGION_STATS.map((item) => {
              const percent = Math.round((item.valueMillions / maxValue) * 100);
              return (
                <div key={item.regionName} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                    <span className="text-slate-100 flex items-center gap-2">
                      <span className="text-amber-400 font-bold">
                        {item.country === 'Kenya' ? '🇰🇪' : item.country === 'Tanzania' ? '🇹🇿' : item.country === 'Uganda' ? '🇺🇬' : item.country === 'Ethiopia' ? '🇪🇹' : '🇸🇴'} {item.regionName}
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({item.depositsCount} deposits • {item.topMinerals.join(', ')})
                      </span>
                    </span>
                    <span className="text-emerald-400 font-mono">${item.valueMillions}M</span>
                  </div>

                  <div className="w-full bg-slate-950 rounded-full h-3.5 p-0.5 border border-slate-800 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Commodity Category Share */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <PieChart className="w-5 h-5 text-cyan-400" />
              <span>Regional Value Distribution</span>
            </h3>

            <div className="space-y-4">
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-amber-500 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-200">Precious Metals (Gold/Bullion)</div>
                    <div className="text-[10px] text-slate-400">Tanzania Geita, Uganda Karamoja, Kenya Migori</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-amber-400">$8,500M</div>
                  <div className="text-[10px] text-slate-400">46.7% Share</div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-cyan-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-200">Precious Gemstones</div>
                    <div className="text-[10px] text-slate-400">Tanzanite, Tsavorite, Welo Opal, Ruby</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-cyan-400">$4,200M</div>
                  <div className="text-[10px] text-slate-400">23.1% Share</div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-rose-500 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-200">Critical & Heavy Minerals</div>
                    <div className="text-[10px] text-slate-400">Titanium, Tantalite, Lithium, Graphite</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-rose-400">$3,500M</div>
                  <div className="text-[10px] text-slate-400">19.2% Share</div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-purple-500 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-200">Industrial & Construction</div>
                    <div className="text-[10px] text-slate-400">Quartz, Gypsum, Marble, Soda Ash</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-purple-400">$2,000M</div>
                  <div className="text-[10px] text-slate-400">11.0% Share</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
