// src/pages/home.jsx  — Professional Binance-inspired Home
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/navbar";
import TickerBar from "../components/tickerbar";
import MarketMiniCards from "../components/marketminicard";
import { isLoggedIn } from "../utils/auth";
import { gsap } from "gsap";

export default function Home() {
  const heroRef = useRef(null);
  const loggedIn = isLoggedIn();

  // Trending coins state
  const [trending, setTrending] = useState([]);
  const [trendLoading, setTrendLoading] = useState(true);

  // Platform stats (live from markets API)
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(heroRef.current, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: "power2.out" });
    }
  }, []);

  useEffect(() => {
    const loadTrending = async () => {
      try {
        const res = await fetch("/api/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1");
        if (!res.ok) return;
        const data = await res.json();
        // Sort by 24h change descending for "trending gainers"
        const sorted = [...data].sort((a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0));
        setTrending(sorted.slice(0, 6));
        // Compute aggregate stats
        const totalCap = data.reduce((sum, c) => sum + (c.market_cap || 0), 0);
        setStats({
          totalCap: (totalCap / 1e12).toFixed(2) + "T",
          coins: data.length + "+",
        });
      } catch { /* silent */ }
      finally { setTrendLoading(false); }
    };
    loadTrending();
  }, []);

  const features = [
    { icon: "⚡", title: "Real-Time Data",    desc: "Live prices streamed from top exchanges via CoinGecko API." },
    { icon: "🔒", title: "Secure Auth",        desc: "JWT-protected accounts with bcrypt-hashed passwords." },
    { icon: "⭐", title: "Smart Watchlist",    desc: "Track your favourite coins with personal notes." },
    { icon: "🤝", title: "P2P Trading",        desc: "Post buy/sell ads and trade directly with other users." },
    { icon: "📊", title: "Market Charts",      desc: "Interactive 365-day price charts for every coin." },
    { icon: "🌐", title: "200+ Coins",         desc: "Browse top cryptocurrencies sorted by market cap." },
  ];

  const fmtPrice = (p) => p < 1 ? `$${p.toFixed(4)}` : `$${p.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="bg-slate-950 min-h-screen">
      <Navbar />
      <TickerBar />

      {/* Background orbs */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-3xl" />
      </div>

      {/* ══ HERO ══════════════════════════════════════════════════════════════ */}
      <section ref={heroRef} className="relative pt-20 pb-10 px-6 text-center overflow-hidden">
        {/* Live indicator */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/5 mb-7">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm text-cyan-300 font-medium">Live Market Data · Updated Every 30s</span>
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 mb-5 leading-tight">
          Your Gateway to<br className="hidden sm:block" /> Crypto Markets
        </h1>
        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          Real-time prices, smart watchlists, and P2P trading — all in one professional platform.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4 mb-14">
          {!loggedIn ? (
            <>
              <Link to="/signup" className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-105">
                Get Started Free
              </Link>
              <Link to="/markets" className="px-8 py-3.5 border-2 border-cyan-500/40 text-cyan-400 rounded-xl font-bold text-lg hover:border-cyan-400 hover:bg-cyan-500/10 transition-all duration-300">
                View Markets
              </Link>
              <Link to="/p2p" className="px-8 py-3.5 border-2 border-blue-500/40 text-blue-400 rounded-xl font-bold text-lg hover:border-blue-400 hover:bg-blue-500/10 transition-all duration-300">
                P2P Trading
              </Link>
            </>
          ) : (
            <>
              <Link to="/markets" className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-105">
                Go to Markets
              </Link>
              <Link to="/p2p" className="px-8 py-3.5 border-2 border-cyan-500/40 text-cyan-400 rounded-xl font-bold text-lg hover:border-cyan-400 hover:bg-cyan-500/10 transition-all duration-300">
                P2P Trading
              </Link>
              <Link to="/watchlist" className="px-8 py-3.5 border-2 border-blue-500/40 text-blue-400 rounded-xl font-bold text-lg hover:border-blue-400 hover:bg-blue-500/10 transition-all duration-300">
                ⭐ Watchlist
              </Link>
            </>
          )}
        </div>

        {/* BTC / ETH / DOGE live mini cards */}
        <MarketMiniCards />
      </section>

      {/* ══ PLATFORM STATS ═══════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { number: stats?.totalCap || "…", label: "Market Cap Tracked" },
            { number: "200+",                 label: "Cryptocurrencies" },
            { number: "50K+",                 label: "Active Users" },
            { number: "24/7",                 label: "Live Data" },
          ].map((s, i) => (
            <div key={i} className="bg-slate-800/40 border border-slate-700/40 rounded-2xl p-6 hover:border-cyan-500/30 transition-all duration-300">
              <div className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-1">{s.number}</div>
              <p className="text-slate-400 text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══ TRENDING GAINERS ════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">🔥 Trending <span className="text-cyan-400">Gainers</span></h2>
            <p className="text-slate-400 text-sm mt-1">Top 24h performers from the market</p>
          </div>
          <Link to="/markets" className="text-cyan-400 text-sm font-semibold hover:text-cyan-300 transition flex items-center gap-1">
            See All Markets →
          </Link>
        </div>

        {trendLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array(6).fill(0).map((_, i) => <div key={i} className="h-32 rounded-xl bg-slate-800/50 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {trending.map((coin) => {
              const change = coin.price_change_percentage_24h || 0;
              const isUp = change >= 0;
              return (
                <Link to="/markets" key={coin.id} className="group bg-slate-800/50 border border-slate-700/40 rounded-xl p-4 hover:border-cyan-500/40 hover:bg-slate-800 transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                  <div className="flex items-center gap-2 mb-3">
                    <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" />
                    <div>
                      <p className="text-xs font-bold text-slate-200">{coin.symbol.toUpperCase()}</p>
                    </div>
                  </div>
                  <p className="text-white font-black text-sm font-mono">{fmtPrice(coin.current_price)}</p>
                  <p className={`text-xs font-bold mt-1 ${isUp ? "text-green-400" : "text-red-400"}`}>
                    {isUp ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ══ FEATURES GRID ════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Everything You Need to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Trade Smarter</span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">A complete crypto platform built with professional-grade tools.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div key={i} className="group bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur border border-slate-700/40 rounded-2xl p-6 hover:border-cyan-500/40 transition-all duration-400 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-1">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="text-cyan-400 text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              <div className="mt-4 h-0.5 w-0 bg-gradient-to-r from-cyan-400 to-blue-500 group-hover:w-full transition-all duration-500" />
            </div>
          ))}
        </div>
      </section>

      {/* ══ P2P PROMO BANNER ══════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="relative overflow-hidden bg-gradient-to-r from-cyan-900/40 via-blue-900/40 to-cyan-900/40 border border-cyan-500/20 rounded-3xl p-10 text-center">
          <div className="absolute inset-0 opacity-10" style={{ background: "radial-gradient(circle at 20% 50%, #06b6d4 0%, transparent 60%), radial-gradient(circle at 80% 50%, #3b82f6 0%, transparent 60%)" }} />
          <div className="relative z-10">
            <div className="text-5xl mb-4">🤝</div>
            <h2 className="text-3xl font-black text-white mb-3">P2P Trading — Your Terms</h2>
            <p className="text-slate-300 text-lg mb-7 max-w-xl mx-auto">
              Post buy or sell ads, set your own price, pick your payment method, and trade directly with other users.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/p2p" className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl hover:shadow-2xl hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-105">
                Browse P2P Ads
              </Link>
              {loggedIn && (
                <Link to="/p2p" className="px-8 py-3.5 border-2 border-cyan-400/50 text-cyan-300 font-bold rounded-xl hover:bg-cyan-500/10 transition-all duration-300">
                  Post an Ad
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══ CTA ══════════════════════════════════════════════════════════════ */}
      {!loggedIn && (
        <section className="max-w-3xl mx-auto px-6 py-16 text-center">
          <div className="bg-gradient-to-r from-cyan-500/15 to-blue-500/15 backdrop-blur border border-cyan-400/20 rounded-3xl p-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Start?</h2>
            <p className="text-slate-400 text-lg mb-8">Join thousands of traders on Crypto Pulse — it's free.</p>
            <Link to="/signup" className="inline-block px-10 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-105">
              Create Free Account
            </Link>
          </div>
        </section>
      )}

      {/* ══ FOOTER ═══════════════════════════════════════════════════════════ */}
      <footer className="bg-slate-900/60 backdrop-blur border-t border-cyan-500/10 py-10 mt-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <p className="text-cyan-400 font-bold text-lg">Crypto Pulse</p>
            <p className="text-slate-500 text-sm mt-1">© 2025 Crypto Pulse. All Rights Reserved.</p>
          </div>
          <div className="flex gap-6 text-slate-400 text-sm">
            <Link to="/markets"  className="hover:text-cyan-400 transition">Markets</Link>
            <Link to="/p2p"      className="hover:text-cyan-400 transition">P2P</Link>
            <Link to="/features" className="hover:text-cyan-400 transition">Features</Link>
            <Link to="/about"    className="hover:text-cyan-400 transition">About</Link>
            <Link to="/contact"  className="hover:text-cyan-400 transition">Contact</Link>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0,0) scale(1); }
          33%       { transform: translate(20px,-30px) scale(1.05); }
          66%       { transform: translate(-15px,20px) scale(0.95); }
        }
        .animate-blob { animation: blob 8s infinite; }
      `}</style>
    </div>
  );
}
