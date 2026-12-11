// backend/routes/news.js
// Crypto news proxy — fetches from CoinGecko's free status/updates or
// alternative free RSS feeds and caches them
import express from "express";
import axios from "axios";

const router = express.Router();

// In-memory cache
let cachedNews = [];
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// ── GET /api/news ───────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    // Return cached if fresh
    if (cachedNews.length > 0 && Date.now() - cacheTimestamp < CACHE_TTL) {
      return res.json({ news: cachedNews });
    }

    // Try CoinGecko status updates (free, no API key)
    let articles = [];

    try {
      const cgRes = await axios.get(
        "https://api.coingecko.com/api/v3/status_updates?per_page=20",
        { timeout: 8000 }
      );
      if (cgRes.data?.status_updates) {
        articles = cgRes.data.status_updates.map((item, idx) => ({
          id: idx,
          title: item.project?.name
            ? `${item.project.name}: ${(item.description || "").slice(0, 120)}`
            : (item.description || "").slice(0, 120),
          description: (item.description || "").slice(0, 300),
          source: item.project?.name || "CoinGecko",
          image: item.project?.image?.small || null,
          url: item.project?.links?.homepage?.[0] || "#",
          category: item.category || "general",
          created_at: item.created_at || new Date().toISOString(),
        }));
      }
    } catch (_) {
      // CoinGecko status_updates may be deprecated — use fallback
    }

    // Fallback: use CoinGecko trending + search news as curated "news"
    if (articles.length === 0) {
      try {
        const trendRes = await axios.get(
          "https://api.coingecko.com/api/v3/search/trending",
          { timeout: 8000 }
        );
        const trending = trendRes.data?.coins || [];
        articles = trending.map((item, idx) => {
          const coin = item.item;
          return {
            id: idx,
            title: `${coin.name} (${coin.symbol}) is trending — #${coin.market_cap_rank || "N/A"} by market cap`,
            description: `${coin.name} is currently trending on CoinGecko. Market cap rank: #${coin.market_cap_rank || "N/A"}. Score: ${coin.score + 1}/7.`,
            source: "CoinGecko Trending",
            image: coin.small || coin.thumb || null,
            url: `https://www.coingecko.com/en/coins/${coin.id}`,
            category: "trending",
            created_at: new Date().toISOString(),
          };
        });
      } catch (_) {}
    }

    // Final fallback — static curated news
    if (articles.length === 0) {
      articles = [
        {
          id: 0,
          title: "Bitcoin continues to dominate the crypto market",
          description: "Bitcoin maintains its position as the leading cryptocurrency by market capitalization, with institutional adoption continuing to grow.",
          source: "Crypto Pulse",
          image: null,
          url: "#",
          category: "market",
          created_at: new Date().toISOString(),
        },
        {
          id: 1,
          title: "Ethereum network upgrades boost transaction speeds",
          description: "Recent Ethereum network improvements have significantly reduced gas fees and increased transaction throughput.",
          source: "Crypto Pulse",
          image: null,
          url: "#",
          category: "technology",
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          title: "DeFi total value locked reaches new highs",
          description: "Decentralized finance protocols continue to attract capital, with TVL growing across major chains.",
          source: "Crypto Pulse",
          image: null,
          url: "#",
          category: "defi",
          created_at: new Date().toISOString(),
        },
      ];
    }

    cachedNews = articles;
    cacheTimestamp = Date.now();
    res.json({ news: articles });
  } catch (err) {
    console.error("News fetch error:", err.message);
    // Return cache even if stale
    if (cachedNews.length > 0) {
      return res.json({ news: cachedNews });
    }
    res.status(500).json({ error: "Failed to fetch news." });
  }
});

export default router;
