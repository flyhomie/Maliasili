import React, { useState } from 'react';
import { Ship, TrendingUp, TrendingDown, Calculator, Warehouse, DollarSign } from 'lucide-react';
import { COMMODITIES, EXPORT_HUBS } from '../data/defaultData';
import { TradeRouteManager } from './TradeRouteManager';

export const TradeView: React.FC = () => {
  // Calculator state
  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(COMMODITIES[0].id);
  const [quantity, setQuantity] = useState<number>(10);
  const [currencyRate] = useState<number>(130); // 1 USD = 130 KES approx

  const selectedCommodity = COMMODITIES.find((c) => c.id === selectedCommodityId) || COMMODITIES[0];
  const calculatedUsd = selectedCommodity.price * quantity;
  const calculatedKes = calculatedUsd * currencyRate;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Ship className="w-6 h-6 text-amber-400" />
            <span>Trade, Logistics & Market Values</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time market commodity prices, value estimator, export hub infrastructure, and secure transport corridors.
          </p>
        </div>
      </div>

      {/* Grid: Live Prices + Converter Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Commodities Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <span>Live Market Index</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">Spot Rate Benchmark</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Commodity</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Market Price</th>
                  <th className="p-3">24h Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {COMMODITIES.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-bold text-slate-100">{item.name}</td>
                    <td className="p-3 text-xs text-slate-400">{item.category}</td>
                    <td className="p-3 font-mono font-semibold text-amber-400">
                      ${item.price.toLocaleString()} <span className="text-[10px] text-slate-400">{item.unit}</span>
                    </td>
                    <td className="p-3">
                      {item.trend === 'up' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <TrendingUp className="w-3.5 h-3.5" /> +{item.changePercent}%
                        </span>
                      ) : item.trend === 'down' ? (
                        <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                          <TrendingDown className="w-3.5 h-3.5" /> {item.changePercent}%
                        </span>
                      ) : (
                        <span className="text-slate-400 font-semibold">0.0%</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Estimator Calculator */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/30 p-6 rounded-2xl shadow-xl flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-lg mb-2">
              <Calculator className="w-5 h-5" />
              <span>Mineral Valuation Calculator</span>
            </div>
            <p className="text-xs text-slate-400">
              Calculate estimated market value based on live benchmark pricing and custom quantity inputs.
            </p>

            <div className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Commodity</label>
                <select
                  value={selectedCommodityId}
                  onChange={(e) => setSelectedCommodityId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-200"
                >
                  {COMMODITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (${c.price} / {c.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Quantity ({selectedCommodity.unit.split('/')[1] || 'units'})
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Result Card */}
          <div className="bg-slate-950/80 border border-amber-500/20 p-4 rounded-xl space-y-2 text-center">
            <span className="text-[11px] text-slate-400 uppercase tracking-widest font-semibold">Estimated Gross Value</span>
            <div className="text-2xl sm:text-3xl font-black text-amber-400">
              ${calculatedUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
            </div>
            <div className="text-xs font-mono text-emerald-400">
              ≈ KES {calculatedKes.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
          </div>
        </div>
      </div>

      {/* Export Hubs Section */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Warehouse className="w-5 h-5 text-amber-400" />
          <span>Regional Gateway Export Hubs</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {EXPORT_HUBS.map((hub) => (
            <div key={hub.id} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-200">{hub.name}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">{hub.type} • Capacity: {hub.capacity}</p>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                hub.status === 'Active' || hub.status === 'Operational'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              }`}>
                {hub.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Regional Trade Routes Manager */}
      <TradeRouteManager />
    </div>
  );
};
