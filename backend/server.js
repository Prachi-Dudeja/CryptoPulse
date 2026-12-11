import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import cors from "cors";
import { initDB } from "./database.js";
import authRoutes from "./routes/auth.js";
import marketsRoutes from "./routes/markets.js";
import watchlistRoutes from "./routes/watchlist.js";
import p2pRoutes from "./routes/p2p.js";
import pricesRoutes from "./routes/prices.js";
import newsRoutes from "./routes/news.js";
import alertsRoutes from "./routes/alerts.js";
import portfolioRoutes from "./routes/portfolio.js";

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
  credentials: true,
}));
app.use(express.json());

// ─── Routes ─────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/markets", marketsRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/p2p", p2pRoutes);
app.use("/api/prices", pricesRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/alerts", alertsRoutes);
app.use("/api/portfolio", portfolioRoutes);

// ─── Health Check ───────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Frontend (built Vite app) ──────────────────────────────────────────
const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../crypto/dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(distDir, "index.html")));
}

// ─── 404 fallback ───────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ─── Error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ─── Initialize DB, then start server ───────────────────────────────────
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Crypto Pulse API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  });
