// backend/routes/prices.js
// Real-time price streaming via Binance WebSocket → Server-Sent Events (SSE)
// No extra npm packages — uses Node 22 native WebSocket + Express SSE

import express from "express";

const router = express.Router();

// ── Binance stream symbols ─────────────────────────────────────────────────
const SYMBOLS = [
  "btcusdt", "ethusdt", "dogeusdt", "solusdt", "bnbusdt",
  "xrpusdt", "adausdt", "avaxusdt", "maticusdt", "dotusdt",
  "shibusdt", "ltcusdt", "linkusdt", "uniusdt", "atomusdt",
  "nearusdt", "filusdt", "trxusdt", "etcusdt", "xlmusdt",
];

// Map Binance symbol → CoinGecko-style id (for frontend compatibility)
const SYMBOL_TO_ID = {
  btcusdt:    { id: "bitcoin",       name: "Bitcoin",       symbol: "BTC" },
  ethusdt:    { id: "ethereum",      name: "Ethereum",      symbol: "ETH" },
  dogeusdt:   { id: "dogecoin",      name: "Dogecoin",      symbol: "DOGE" },
  solusdt:    { id: "solana",        name: "Solana",        symbol: "SOL" },
  bnbusdt:    { id: "binancecoin",   name: "BNB",           symbol: "BNB" },
  xrpusdt:    { id: "ripple",        name: "XRP",           symbol: "XRP" },
  adausdt:    { id: "cardano",       name: "Cardano",       symbol: "ADA" },
  avaxusdt:   { id: "avalanche-2",   name: "Avalanche",     symbol: "AVAX" },
  maticusdt:  { id: "matic-network", name: "Polygon",       symbol: "MATIC" },
  dotusdt:    { id: "polkadot",      name: "Polkadot",      symbol: "DOT" },
  shibusdt:   { id: "shiba-inu",     name: "Shiba Inu",     symbol: "SHIB" },
  ltcusdt:    { id: "litecoin",      name: "Litecoin",      symbol: "LTC" },
  linkusdt:   { id: "chainlink",     name: "Chainlink",     symbol: "LINK" },
  uniusdt:    { id: "uniswap",       name: "Uniswap",       symbol: "UNI" },
  atomusdt:   { id: "cosmos",        name: "Cosmos",        symbol: "ATOM" },
  nearusdt:   { id: "near",          name: "NEAR Protocol", symbol: "NEAR" },
  filusdt:    { id: "filecoin",      name: "Filecoin",      symbol: "FIL" },
  trxusdt:    { id: "tron",          name: "TRON",          symbol: "TRX" },
  etcusdt:    { id: "ethereum-classic", name: "Ethereum Classic", symbol: "ETC" },
  xlmusdt:    { id: "stellar",       name: "Stellar",       symbol: "XLM" },
};

// ── Shared in-memory price store ───────────────────────────────────────────
// Stores latest ticker data per symbol
const priceStore = {};

// Set of active SSE response objects
const sseClients = new Set();

// ── Broadcast to all SSE clients ───────────────────────────────────────────
function broadcast(data) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch (_) {
      sseClients.delete(res);
    }
  }
}

// ── Binance WebSocket connection ───────────────────────────────────────────
const STREAMS = SYMBOLS.map((s) => `${s}@ticker`).join("/");
const BINANCE_WS_URL = `wss://stream.binance.com:9443/stream?streams=${STREAMS}`;

let binanceWs = null;
let reconnectTimer = null;

function connectBinance() {
  if (binanceWs) {
    try { binanceWs.close(); } catch (_) {}
  }

  console.log("🔌 Connecting to Binance WebSocket...");
  binanceWs = new WebSocket(BINANCE_WS_URL);

  binanceWs.onopen = () => {
    console.log("✅ Binance WebSocket connected — real-time prices active");
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  };

  binanceWs.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (!msg.data) return;

      const tick = msg.data;
      const sym = tick.s?.toLowerCase(); // e.g. "BTCUSDT" → "btcusdt"
      const meta = SYMBOL_TO_ID[sym];
      if (!meta) return;

      const price = parseFloat(tick.c);           // current price
      const change24h = parseFloat(tick.P);        // 24h % change
      const high24h = parseFloat(tick.h);          // 24h high
      const low24h = parseFloat(tick.l);           // 24h low
      const volume24h = parseFloat(tick.v);        // 24h base volume
      const quoteVolume = parseFloat(tick.q);      // 24h quote volume (USD)

      const entry = {
        id: meta.id,
        symbol: meta.symbol,
        name: meta.name,
        current_price: price,
        price_change_percentage_24h: change24h,
        high_24h: high24h,
        low_24h: low24h,
        total_volume: quoteVolume,
        last_updated: new Date().toISOString(),
      };

      priceStore[meta.id] = entry;

      // Broadcast the single updated coin to all SSE clients
      broadcast({ type: "tick", coin: entry });
    } catch (err) {
      // ignore parse errors
    }
  };

  binanceWs.onerror = (err) => {
    console.error("Binance WS error:", err.message || err);
  };

  binanceWs.onclose = (event) => {
    console.warn(`⚠️  Binance WS closed (code ${event.code}). Reconnecting in 5s...`);
    reconnectTimer = setTimeout(connectBinance, 5000);
  };
}

// Start connection immediately when this module loads
connectBinance();

// ── GET /api/prices/snapshot ───────────────────────────────────────────────
// Returns current priceStore as a JSON array (for initial page load)
router.get("/snapshot", (req, res) => {
  const coins = Object.values(priceStore);
  res.json({ coins, count: coins.length, source: "binance" });
});

// ── GET /api/prices/stream ─────────────────────────────────────────────────
// Server-Sent Events endpoint — client subscribes once, receives live ticks
router.get("/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no"); // disable nginx buffering if proxied
  res.flushHeaders();

  // Send current snapshot immediately on connect
  const snapshot = Object.values(priceStore);
  res.write(`data: ${JSON.stringify({ type: "snapshot", coins: snapshot })}\n\n`);

  // Keep-alive ping every 20s
  const pingInterval = setInterval(() => {
    try { res.write(": ping\n\n"); } catch (_) {}
  }, 20000);

  sseClients.add(res);
  console.log(`📡 SSE client connected (total: ${sseClients.size})`);

  req.on("close", () => {
    clearInterval(pingInterval);
    sseClients.delete(res);
    console.log(`📡 SSE client disconnected (total: ${sseClients.size})`);
  });
});

export default router;
