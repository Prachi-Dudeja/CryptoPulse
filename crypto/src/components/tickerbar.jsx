// src/components/tickerbar.jsx
// Live scrolling ticker — real-time prices via Binance WebSocket (SSE hook)
import React from "react";
import { useLivePrices } from "../hooks/useLivePrices";

// Order to display in ticker
const TICKER_ORDER = [
  "bitcoin", "ethereum", "dogecoin", "solana", "binancecoin",
  "ripple", "cardano", "avalanche-2", "polkadot", "litecoin",
  "chainlink", "uniswap", "shiba-inu", "tron", "stellar",
];

export default function TickerBar() {
  const prices = useLivePrices();

  const coins = TICKER_ORDER
    .map((id) => prices[id])
    .filter(Boolean);

  if (coins.length === 0) return null;

  // Duplicate for seamless infinite scroll
  const items = [...coins, ...coins];

  return (
    <div className="bg-slate-900 border-b border-slate-700/60 overflow-hidden h-9 flex items-center relative">
      {/* Left fade */}
      <div className="absolute left-0 top-0 h-full w-16 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none" />
      {/* Right fade */}
      <div className="absolute right-0 top-0 h-full w-16 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none" />

      <div
        className="flex gap-0 ticker-track whitespace-nowrap"
        style={{ animation: "ticker-scroll 40s linear infinite" }}
      >
        {items.map((coin, idx) => {
          const change = coin.price_change_percentage_24h || 0;
          const isUp = change >= 0;
          const price = coin.current_price;
          return (
            <span
              key={`${coin.id}-${idx}`}
              className="inline-flex items-center gap-1.5 px-5 text-xs font-medium border-r border-slate-700/40 h-9"
            >
              {coin.image && (
                <img src={coin.image} alt={coin.name} className="w-3.5 h-3.5 rounded-full" />
              )}
              <span className="text-slate-300 font-semibold">{coin.symbol?.toUpperCase()}</span>
              <span className="text-white font-mono">
                ${price < 1
                  ? price.toFixed(price < 0.01 ? 6 : 4)
                  : price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className={`${isUp ? "text-green-400" : "text-red-400"} font-semibold`}>
                {isUp ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
              </span>
            </span>
          );
        })}
      </div>

      <style>{`
        @keyframes ticker-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .ticker-track { will-change: transform; }
        .ticker-track:hover { animation-play-state: paused; }
      `}</style>
    </div>
  );
}
