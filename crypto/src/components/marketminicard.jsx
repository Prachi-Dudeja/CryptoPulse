// src/components/marketminicard.jsx
// Compact BTC / ETH / DOGE live price cards — real-time via Binance (SSE hook)
import React from "react";
import { useLivePrices } from "../hooks/useLivePrices";

const FEATURED = [
  { id: "bitcoin",  symbol: "BTC", name: "Bitcoin",  color: "from-orange-500/20 to-orange-600/5", border: "border-orange-500/30", accent: "text-orange-400" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum", color: "from-blue-500/20 to-blue-600/5",     border: "border-blue-500/30",   accent: "text-blue-400" },
  { id: "dogecoin", symbol: "DOGE",name: "Dogecoin", color: "from-yellow-500/20 to-yellow-600/5", border: "border-yellow-500/30", accent: "text-yellow-400" },
];

export default function MarketMiniCards() {
  const prices = useLivePrices();

  const hasData = FEATURED.some((f) => prices[f.id]);

  if (!hasData) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mt-10">
        {FEATURED.map((f) => (
          <div key={f.id} className="h-28 rounded-2xl bg-slate-800/50 animate-pulse border border-slate-700/40" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mt-10">
      {FEATURED.map((f) => {
        const coin = prices[f.id];
        if (!coin) return null;
        const change = coin.price_change_percentage_24h || 0;
        const isUp = change >= 0;
        const price = coin.current_price;

        return (
          <div
            key={f.id}
            className={`bg-gradient-to-br ${f.color} backdrop-blur border ${f.border} rounded-2xl p-5 hover:scale-[1.03] transition-all duration-300 cursor-default`}
          >
            <div className="flex items-center gap-2 mb-3">
              {coin.image && (
                <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" />
              )}
              <div>
                <p className={`font-bold text-sm ${f.accent}`}>{f.symbol}</p>
                <p className="text-slate-500 text-xs">{f.name}</p>
              </div>
              {/* Live indicator dot */}
              <span className="ml-auto flex items-center gap-1 text-[10px] text-green-400 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
                LIVE
              </span>
            </div>
            <p className="text-white text-xl font-black font-mono">
              ${price < 1
                ? price.toFixed(price < 0.01 ? 6 : 4)
                : price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={`text-sm font-semibold mt-1 ${isUp ? "text-green-400" : "text-red-400"}`}>
              {isUp ? "▲" : "▼"} {Math.abs(change).toFixed(2)}% (24h)
            </p>
          </div>
        );
      })}
    </div>
  );
}
