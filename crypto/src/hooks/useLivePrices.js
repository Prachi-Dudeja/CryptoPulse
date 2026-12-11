// src/hooks/useLivePrices.js
// Shared hook — opens ONE SSE connection to /api/prices/stream
// and keeps an in-memory map of live prices from Binance.
// Falls back to /api/markets (CoinGecko) if SSE is unavailable.

import { useState, useEffect, useRef } from "react";

// Module-level shared state so all component instances share one SSE connection
let sharedPrices = {};         // { coinId → coinData }
let listeners = new Set();     // callbacks to notify on update
let sseInstance = null;        // the single EventSource
let sseStatus = "idle";        // idle | connecting | connected | fallback

function notifyAll() {
  for (const fn of listeners) fn({ ...sharedPrices });
}

function startSSE() {
  if (sseInstance || sseStatus === "connecting") return;
  sseStatus = "connecting";

  const es = new EventSource("/api/prices/stream");
  sseInstance = es;

  es.onopen = () => {
    sseStatus = "connected";
    console.log("📡 Live prices connected (Binance via SSE)");
  };

  es.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);

      if (msg.type === "snapshot") {
        // Initial snapshot — load all coins at once
        msg.coins.forEach((c) => { sharedPrices[c.id] = c; });
        notifyAll();
        // Binance may be unreachable from the server (e.g. geo-blocked), leaving
        // the snapshot empty — poll CoinGecko so the UI still shows data.
        if (msg.coins.length === 0) startFallback();
      } else if (msg.type === "tick") {
        // Single coin update — merge price fields only
        const c = msg.coin;
        sharedPrices[c.id] = { ...(sharedPrices[c.id] || {}), ...c };
        notifyAll();
      }
    } catch (_) {}
  };

  es.onerror = () => {
    console.warn("⚠️  SSE error — falling back to CoinGecko polling");
    es.close();
    sseInstance = null;
    sseStatus = "fallback";
    startFallback();
  };
}

let fallbackInterval = null;
async function startFallback() {
  if (fallbackInterval) return;
  const poll = async () => {
    try {
      const res = await fetch("/api/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1");
      if (!res.ok) return;
      const list = await res.json();
      list.forEach((c) => { sharedPrices[c.id] = c; });
      notifyAll();
    } catch (_) {}
  };
  await poll();
  fallbackInterval = setInterval(poll, 15000);
}

// ── The hook ───────────────────────────────────────────────────────────────
export function useLivePrices() {
  const [prices, setPrices] = useState(sharedPrices);

  useEffect(() => {
    // Register this component as a listener
    const handler = (updated) => setPrices(updated);
    listeners.add(handler);

    // Start SSE if not already running
    if (sseStatus === "idle") startSSE();

    // If we already have data, immediately set it
    if (Object.keys(sharedPrices).length > 0) {
      setPrices({ ...sharedPrices });
    }

    return () => {
      listeners.delete(handler);
      // Don't close SSE — keep it alive for other mounted components
    };
  }, []);

  return prices; // { coinId: { id, symbol, name, current_price, price_change_percentage_24h, ... } }
}

export default useLivePrices;
