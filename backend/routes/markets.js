import express from "express";
import axios from "axios";

const router = express.Router();

const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

// Simple in-memory cache to avoid hammering CoinGecko
const cache = new Map();
const CACHE_TTL = 30_000; // 30 seconds

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

// ─── GET /api/markets ───────────────────────────────────────────────────
// Proxy for CoinGecko /coins/markets
router.get("/", async (req, res) => {
  try {
    const { vs_currency = "usd", order = "market_cap_desc", per_page = 20, page = 1 } = req.query;

    const cacheKey = `markets_${vs_currency}_${order}_${per_page}_${page}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const url = `${COINGECKO_BASE}/coins/markets`;
    const response = await axios.get(url, {
      params: {
        vs_currency,
        order,
        per_page,
        page,
        sparkline: false,
        price_change_percentage: "24h",
      },
      timeout: 10000,
    });

    setCache(cacheKey, response.data);
    res.json(response.data);
  } catch (err) {
    console.error("Markets proxy error:", err.message);
    if (err.response?.status === 429) {
      return res.status(429).json({ error: "Rate limited. Please try again shortly." });
    }
    res.status(500).json({ error: "Failed to fetch market data." });
  }
});

// ─── GET /api/markets/:id/chart ─────────────────────────────────────────
// Proxy for CoinGecko /coins/:id/market_chart
router.get("/:id/chart", async (req, res) => {
  try {
    const { id } = req.params;
    const { vs_currency = "usd", days = 7 } = req.query;

    const cacheKey = `chart_${id}_${vs_currency}_${days}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const url = `${COINGECKO_BASE}/coins/${id}/market_chart`;
    const response = await axios.get(url, {
      params: { vs_currency, days },
      timeout: 10000,
    });

    setCache(cacheKey, response.data);
    res.json(response.data);
  } catch (err) {
    console.error("Chart proxy error:", err.message);
    if (err.response?.status === 429) {
      return res.status(429).json({ error: "Rate limited. Please try again shortly." });
    }
    res.status(500).json({ error: "Failed to fetch chart data." });
  }
});

export default router;
