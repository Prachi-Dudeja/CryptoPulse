// src/pages/features.jsx — Fully Interactive Features Page
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/navbar";
import { useLivePrices } from "../hooks/useLivePrices";
import { isLoggedIn, getToken } from "../utils/auth";
import { gsap } from "gsap";

// ── COIN OPTIONS for dropdowns ──────────────────────────────────────────────
const COIN_OPTIONS = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "dogecoin", symbol: "DOGE", name: "Dogecoin" },
  { id: "solana", symbol: "SOL", name: "Solana" },
  { id: "binancecoin", symbol: "BNB", name: "BNB" },
  { id: "ripple", symbol: "XRP", name: "XRP" },
  { id: "cardano", symbol: "ADA", name: "Cardano" },
  { id: "avalanche-2", symbol: "AVAX", name: "Avalanche" },
  { id: "polkadot", symbol: "DOT", name: "Polkadot" },
  { id: "litecoin", symbol: "LTC", name: "Litecoin" },
  { id: "chainlink", symbol: "LINK", name: "Chainlink" },
  { id: "uniswap", symbol: "UNI", name: "Uniswap" },
  { id: "shiba-inu", symbol: "SHIB", name: "Shiba Inu" },
  { id: "tron", symbol: "TRX", name: "TRON" },
  { id: "stellar", symbol: "XLM", name: "Stellar" },
];

const fmtPrice = (p) => {
  if (p === undefined || p === null) return "—";
  return p < 1
    ? `$${p.toFixed(p < 0.01 ? 6 : 4)}`
    : `$${p.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// ════════════════════════════════════════════════════════════════════════════
// 1. REAL-TIME PRICES SECTION
// ════════════════════════════════════════════════════════════════════════════
function RealTimePricesSection() {
  const prices = useLivePrices();
  const coins = COIN_OPTIONS.map((c) => ({ ...c, ...(prices[c.id] || {}) })).filter((c) => c.current_price);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-green-400 text-xs font-semibold uppercase tracking-wide">Live from Binance</span>
      </div>

      {coins.length === 0 ? (
        <div className="text-slate-400 text-center py-8">
          <div className="animate-spin w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full mx-auto mb-3" />
          Connecting to live feed...
        </div>
      ) : (
        <div className="grid gap-3">
          {coins.map((coin) => {
            const change = coin.price_change_percentage_24h || 0;
            const isUp = change >= 0;
            return (
              <div
                key={coin.id}
                className="flex items-center justify-between bg-slate-800/60 border border-slate-700/40 rounded-xl px-4 py-3 hover:border-cyan-500/40 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-cyan-400 w-14">{coin.symbol}</span>
                  <span className="text-slate-400 text-sm hidden sm:inline">{coin.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-white font-mono font-bold">{fmtPrice(coin.current_price)}</span>
                  <span className={`text-sm font-semibold min-w-[70px] text-right ${isUp ? "text-green-400" : "text-red-400"}`}>
                    {isUp ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 2. SMART PRICE ALERTS SECTION
// ════════════════════════════════════════════════════════════════════════════
function SmartAlertsSection() {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();
  const prices = useLivePrices();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Form state
  const [selectedCoin, setSelectedCoin] = useState("bitcoin");
  const [targetPrice, setTargetPrice] = useState("");
  const [direction, setDirection] = useState("above");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Load alerts
  useEffect(() => {
    if (!loggedIn) { setLoading(false); return; }
    const load = async () => {
      try {
        const token = getToken();
        const res = await fetch("/api/alerts", { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();
        setAlerts(data.alerts || []);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    load();
  }, [loggedIn]);

  // Check triggered alerts
  useEffect(() => {
    if (alerts.length === 0 || Object.keys(prices).length === 0) return;
    alerts.forEach((alert) => {
      if (!alert.active || alert.triggered) return;
      const livePrice = prices[alert.coin_id]?.current_price;
      if (!livePrice) return;
      const triggered =
        (alert.direction === "above" && livePrice >= alert.target_price) ||
        (alert.direction === "below" && livePrice <= alert.target_price);
      if (triggered) {
        showToast(`🔔 Alert! ${alert.coin_symbol} is now ${fmtPrice(livePrice)} (target: ${alert.direction} ${fmtPrice(alert.target_price)})`, "success");
        // Mark as triggered locally
        setAlerts((prev) => prev.map((a) => a.id === alert.id ? { ...a, triggered: 1 } : a));
        // Try browser notification
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(`Crypto Pulse Alert: ${alert.coin_symbol}`, {
            body: `${alert.coin_symbol} is now ${fmtPrice(livePrice)} — your target was ${alert.direction} ${fmtPrice(alert.target_price)}`,
          });
        }
      }
    });
  }, [prices, alerts]);

  // Request notification permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!loggedIn) { showToast("Please log in first.", "error"); return; }
    const price = parseFloat(targetPrice);
    if (!price || price <= 0) { showToast("Enter a valid price.", "error"); return; }

    const coin = COIN_OPTIONS.find((c) => c.id === selectedCoin);
    setSubmitting(true);
    try {
      const token = getToken();
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ coin_id: coin.id, coin_name: coin.name, coin_symbol: coin.symbol, target_price: price, direction }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setAlerts((prev) => [data.alert, ...prev]);
      setTargetPrice("");
      showToast(`Alert set for ${coin.symbol} ${direction} ${fmtPrice(price)}!`);
    } catch (err) {
      showToast(err.message, "error");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try {
      const token = getToken();
      await fetch(`/api/alerts/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      showToast("Alert removed.");
    } catch { showToast("Failed to delete.", "error"); }
  };

  if (!loggedIn) {
    return (
      <div className="text-center py-8">
        <p className="text-slate-400 mb-4">Log in to set custom price alerts and get notified in real time.</p>
        <Link to="/login" className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold px-6 py-2.5 rounded-lg transition">
          Log In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-20 right-4 z-50 px-4 py-2 rounded-lg text-sm font-medium shadow-lg animate-pulse ${toast.type === "error" ? "bg-red-500/90 text-white" : "bg-green-500/90 text-white"}`}>
          {toast.message}
        </div>
      )}

      {/* Create Form */}
      <form onSubmit={handleCreate} className="bg-slate-800/50 border border-slate-700/40 rounded-xl p-4 space-y-3">
        <h4 className="text-cyan-400 text-sm font-semibold uppercase tracking-wide">Set New Alert</h4>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={selectedCoin}
            onChange={(e) => setSelectedCoin(e.target.value)}
            className="bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm"
          >
            {COIN_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>{c.symbol} — {c.name}</option>
            ))}
          </select>
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            className="bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm"
          >
            <option value="above">Goes Above</option>
            <option value="below">Goes Below</option>
          </select>
          <input
            type="number"
            step="any"
            min="0"
            placeholder="Target price (USD)"
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            className="bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded-lg px-4 py-2 text-sm transition disabled:opacity-50"
          >
            {submitting ? "Setting..." : "Set Alert"}
          </button>
        </div>
        {/* Show current price hint */}
        {prices[selectedCoin] && (
          <p className="text-xs text-slate-500">
            Current: {fmtPrice(prices[selectedCoin].current_price)}
          </p>
        )}
      </form>

      {/* Active Alerts */}
      {loading ? (
        <div className="text-slate-400 text-center py-4">Loading alerts...</div>
      ) : alerts.length === 0 ? (
        <div className="text-slate-500 text-center py-6 text-sm">No alerts yet. Set one above!</div>
      ) : (
        <div className="space-y-2">
          {alerts.map((alert) => {
            const livePrice = prices[alert.coin_id]?.current_price;
            const isTriggered = alert.triggered;
            return (
              <div
                key={alert.id}
                className={`flex items-center justify-between bg-slate-800/40 border rounded-lg px-4 py-3 ${isTriggered ? "border-green-500/50 bg-green-500/5" : "border-slate-700/40"}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-cyan-400 font-bold text-sm">{alert.coin_symbol}</span>
                  <span className="text-slate-300 text-sm">
                    {alert.direction === "above" ? "▲ above" : "▼ below"} {fmtPrice(alert.target_price)}
                  </span>
                  {livePrice && (
                    <span className="text-slate-500 text-xs">
                      (now: {fmtPrice(livePrice)})
                    </span>
                  )}
                  {isTriggered && (
                    <span className="text-green-400 text-xs font-semibold animate-pulse">🔔 TRIGGERED</span>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(alert.id)}
                  className="text-red-400 hover:text-red-300 text-sm font-medium transition"
                >
                  ✕ Remove
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 3. PORTFOLIO MANAGEMENT SECTION
// ════════════════════════════════════════════════════════════════════════════
function PortfolioSection() {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();
  const prices = useLivePrices();
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  // Form
  const [formCoin, setFormCoin] = useState("bitcoin");
  const [formQty, setFormQty] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Load portfolio
  useEffect(() => {
    if (!loggedIn) { setLoading(false); return; }
    const load = async () => {
      try {
        const token = getToken();
        const res = await fetch("/api/portfolio", { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setPortfolio(data.portfolio || []);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    load();
  }, [loggedIn]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = parseFloat(formQty);
    const price = parseFloat(formPrice);
    if (!qty || qty <= 0) { showToast("Enter valid quantity.", "error"); return; }
    if (!price || price <= 0) { showToast("Enter valid buy price.", "error"); return; }

    const coin = COIN_OPTIONS.find((c) => c.id === formCoin);
    setSubmitting(true);

    try {
      const token = getToken();
      if (editId) {
        // UPDATE
        const res = await fetch(`/api/portfolio/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ quantity: qty, buy_price: price, notes: formNotes }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed");
        setPortfolio((prev) => prev.map((p) => p.id === editId ? data.item : p));
        showToast("Portfolio entry updated!");
      } else {
        // CREATE
        const res = await fetch("/api/portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ coin_id: coin.id, coin_name: coin.name, coin_symbol: coin.symbol, coin_image: null, quantity: qty, buy_price: price, notes: formNotes }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed");
        setPortfolio((prev) => [data.item, ...prev]);
        showToast(`${coin.name} added to portfolio!`);
      }
      resetForm();
    } catch (err) {
      showToast(err.message, "error");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name} from portfolio?`)) return;
    try {
      const token = getToken();
      await fetch(`/api/portfolio/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      setPortfolio((prev) => prev.filter((p) => p.id !== id));
      showToast(`${name} removed.`);
    } catch { showToast("Failed to delete.", "error"); }
  };

  const startEdit = (item) => {
    setEditId(item.id);
    setFormCoin(item.coin_id);
    setFormQty(String(item.quantity));
    setFormPrice(String(item.buy_price));
    setFormNotes(item.notes || "");
    setShowForm(true);
  };

  const resetForm = () => {
    setEditId(null);
    setFormCoin("bitcoin");
    setFormQty("");
    setFormPrice("");
    setFormNotes("");
    setShowForm(false);
  };

  if (!loggedIn) {
    return (
      <div className="text-center py-8">
        <p className="text-slate-400 mb-4">Log in to track your investments and see real-time profit/loss.</p>
        <Link to="/login" className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold px-6 py-2.5 rounded-lg transition">
          Log In
        </Link>
      </div>
    );
  }

  // Calculate totals
  let totalInvested = 0;
  let totalCurrent = 0;
  portfolio.forEach((item) => {
    totalInvested += item.quantity * item.buy_price;
    const livePrice = prices[item.coin_id]?.current_price || item.buy_price;
    totalCurrent += item.quantity * livePrice;
  });
  const totalPL = totalCurrent - totalInvested;
  const totalPLPct = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`fixed top-20 right-4 z-50 px-4 py-2 rounded-lg text-sm font-medium shadow-lg ${toast.type === "error" ? "bg-red-500/90 text-white" : "bg-green-500/90 text-white"}`}>
          {toast.message}
        </div>
      )}

      {/* Portfolio Summary */}
      {portfolio.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-800/50 border border-slate-700/40 rounded-xl p-4 text-center">
            <p className="text-slate-500 text-xs uppercase tracking-wide">Invested</p>
            <p className="text-white text-lg font-bold font-mono mt-1">{fmtPrice(totalInvested)}</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700/40 rounded-xl p-4 text-center">
            <p className="text-slate-500 text-xs uppercase tracking-wide">Current Value</p>
            <p className="text-white text-lg font-bold font-mono mt-1">{fmtPrice(totalCurrent)}</p>
          </div>
          <div className={`bg-slate-800/50 border rounded-xl p-4 text-center ${totalPL >= 0 ? "border-green-500/40" : "border-red-500/40"}`}>
            <p className="text-slate-500 text-xs uppercase tracking-wide">Profit / Loss</p>
            <p className={`text-lg font-bold font-mono mt-1 ${totalPL >= 0 ? "text-green-400" : "text-red-400"}`}>
              {totalPL >= 0 ? "+" : ""}{fmtPrice(totalPL)} ({totalPLPct.toFixed(2)}%)
            </p>
          </div>
        </div>
      )}

      {/* Add Button */}
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded-lg px-5 py-2 text-sm transition"
        >
          + Add Holding
        </button>
      )}

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-slate-800/50 border border-slate-700/40 rounded-xl p-4 space-y-3">
          <h4 className="text-cyan-400 text-sm font-semibold">{editId ? "Edit Holding" : "Add New Holding"}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={formCoin}
              onChange={(e) => setFormCoin(e.target.value)}
              disabled={!!editId}
              className="bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-50"
            >
              {COIN_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>{c.symbol} — {c.name}</option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              min="0"
              placeholder="Quantity"
              value={formQty}
              onChange={(e) => setFormQty(e.target.value)}
              className="bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm placeholder-slate-500"
            />
            <input
              type="number"
              step="any"
              min="0"
              placeholder="Buy price (USD)"
              value={formPrice}
              onChange={(e) => setFormPrice(e.target.value)}
              className="bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm placeholder-slate-500"
            />
            <input
              type="text"
              placeholder="Notes (optional)"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm placeholder-slate-500"
            />
          </div>
          {prices[formCoin] && !editId && (
            <p className="text-xs text-slate-500">Current price: {fmtPrice(prices[formCoin].current_price)}</p>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={submitting} className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded-lg px-5 py-2 text-sm transition disabled:opacity-50">
              {submitting ? "Saving..." : editId ? "Update" : "Add to Portfolio"}
            </button>
            <button type="button" onClick={resetForm} className="text-slate-400 hover:text-white text-sm transition">Cancel</button>
          </div>
        </form>
      )}

      {/* Holdings */}
      {loading ? (
        <p className="text-slate-400 text-center py-4">Loading portfolio...</p>
      ) : portfolio.length === 0 ? (
        <p className="text-slate-500 text-center py-6 text-sm">Your portfolio is empty. Add your first holding!</p>
      ) : (
        <div className="space-y-2">
          {portfolio.map((item) => {
            const livePrice = prices[item.coin_id]?.current_price || item.buy_price;
            const currentVal = item.quantity * livePrice;
            const invested = item.quantity * item.buy_price;
            const pl = currentVal - invested;
            const plPct = invested > 0 ? (pl / invested) * 100 : 0;
            return (
              <div key={item.id} className="bg-slate-800/40 border border-slate-700/40 rounded-xl px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-cyan-400 font-bold">{item.coin_symbol}</span>
                    <span className="text-slate-500 text-sm ml-2">{item.coin_name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => startEdit(item)} className="text-cyan-400 hover:text-cyan-300 text-xs transition">Edit</button>
                    <button onClick={() => handleDelete(item.id, item.coin_name)} className="text-red-400 hover:text-red-300 text-xs transition">Delete</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 text-xs">
                  <div>
                    <span className="text-slate-500">Qty: </span>
                    <span className="text-white font-mono">{item.quantity}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Avg Buy: </span>
                    <span className="text-white font-mono">{fmtPrice(item.buy_price)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Current: </span>
                    <span className="text-white font-mono">{fmtPrice(livePrice)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">P/L: </span>
                    <span className={`font-mono font-semibold ${pl >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {pl >= 0 ? "+" : ""}{fmtPrice(pl)} ({plPct.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                {item.notes && <p className="text-slate-500 text-xs mt-1 italic">📝 {item.notes}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 4. LATEST CRYPTO NEWS SECTION
// ════════════════════════════════════════════════════════════════════════════
function CryptoNewsSection() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch("/api/news");
        if (!res.ok) throw new Error("Failed to fetch news");
        const data = await res.json();
        setNews(data.news || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-slate-800/50 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (error || news.length === 0) {
    return <p className="text-slate-500 text-center py-8 text-sm">Unable to load crypto news right now. Try again later.</p>;
  }

  const formatTimeAgo = (dateStr) => {
    try {
      const diff = Date.now() - new Date(dateStr).getTime();
      const mins = Math.floor(diff / 60000);
      if (mins < 60) return `${mins}m ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs}h ago`;
      return `${Math.floor(hrs / 24)}d ago`;
    } catch { return ""; }
  };

  return (
    <div className="space-y-3">
      {news.slice(0, 10).map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-3 bg-slate-800/40 border border-slate-700/40 rounded-xl p-4 hover:border-cyan-500/40 hover:bg-slate-800/60 transition-all group"
        >
          {item.image && (
            <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="text-white text-sm font-medium leading-tight group-hover:text-cyan-400 transition line-clamp-2">
              {item.title}
            </h4>
            <p className="text-slate-500 text-xs mt-1 line-clamp-2">{item.description}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-cyan-400 text-xs font-medium">{item.source}</span>
              {item.category && (
                <span className="bg-slate-700 text-slate-400 text-[10px] px-2 py-0.5 rounded-full uppercase">{item.category}</span>
              )}
              <span className="text-slate-600 text-xs">{formatTimeAgo(item.created_at)}</span>
            </div>
          </div>
          <span className="text-slate-600 group-hover:text-cyan-400 transition text-sm flex-shrink-0">→</span>
        </a>
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// FEATURES PAGE — Main Component
// ════════════════════════════════════════════════════════════════════════════
export default function Features() {
  const [activeSection, setActiveSection] = useState(null);
  const sectionRef = useRef(null);

  const features = [
    {
      icon: "📈",
      title: "Real-Time Prices",
      description: "Get instant updates on cryptocurrency prices from top global exchanges.",
      sectionKey: "prices",
    },
    {
      icon: "🔔",
      title: "Smart Price Alerts",
      description: "Set custom alerts and get notified when your chosen coins move.",
      sectionKey: "alerts",
    },
    {
      icon: "📊",
      title: "Portfolio Management",
      description: "Track your investments and monitor your portfolio growth over time.",
      sectionKey: "portfolio",
    },
    {
      icon: "📰",
      title: "Latest Crypto News",
      description: "Stay ahead with trending updates and insights from the crypto world.",
      sectionKey: "news",
    },
  ];

  const toggleSection = (key) => {
    setActiveSection((prev) => (prev === key ? null : key));
  };

  // Animate section open
  useEffect(() => {
    if (activeSection && sectionRef.current) {
      gsap.fromTo(
        sectionRef.current,
        { opacity: 0, y: 20, height: 0 },
        { opacity: 1, y: 0, height: "auto", duration: 0.4, ease: "power2.out" }
      );
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeSection]);

  const renderSection = () => {
    switch (activeSection) {
      case "prices":   return <RealTimePricesSection />;
      case "alerts":   return <SmartAlertsSection />;
      case "portfolio": return <PortfolioSection />;
      case "news":     return <CryptoNewsSection />;
      default:         return null;
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen">
      {/* Header */}
      <Navbar />

      {/* Hero Section */}
      <section className="text-center py-20 bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-900">
        <h2 className="text-5xl font-extrabold mb-4">Powerful Features for Crypto Enthusiasts</h2>
        <p className="text-xl max-w-2xl mx-auto">
          Discover the tools that make tracking and managing your crypto simple and efficient.
          <span className="block text-sm mt-2 text-slate-700 font-medium">👇 Click any feature card to try it live</span>
        </p>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const isActive = activeSection === feature.sectionKey;
            return (
              <div
                key={index}
                onClick={() => toggleSection(feature.sectionKey)}
                className={`bg-slate-800 rounded-xl p-6 shadow-lg hover:-translate-y-1 transition cursor-pointer border-2
                  ${isActive
                    ? "border-cyan-400 shadow-cyan-500/30 bg-slate-800/80"
                    : "border-transparent hover:shadow-cyan-500/20 hover:border-cyan-500/30"
                  }`}
              >
                <h3 className="text-cyan-400 text-2xl font-semibold mb-4">
                  {feature.icon} {feature.title}
                </h3>
                <p className="text-slate-300">{feature.description}</p>
                <p className={`text-xs mt-3 font-semibold transition ${isActive ? "text-cyan-400" : "text-slate-500"}`}>
                  {isActive ? "▲ Click to collapse" : "▼ Click to explore"}
                </p>
              </div>
            );
          })}
        </div>

        {/* Expanded Section */}
        {activeSection && (
          <div
            ref={sectionRef}
            className="mt-8 bg-slate-900/80 border border-slate-700/50 rounded-2xl p-6 backdrop-blur"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white text-xl font-bold">
                {features.find((f) => f.sectionKey === activeSection)?.icon}{" "}
                {features.find((f) => f.sectionKey === activeSection)?.title}
              </h3>
              <button
                onClick={() => setActiveSection(null)}
                className="text-slate-500 hover:text-white text-xl transition"
              >
                ✕
              </button>
            </div>
            {renderSection()}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="text-center py-20 bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-900">
        <h2 className="text-5xl font-extrabold mb-4">Ready to Get Started?</h2>
        <p className="text-xl max-w-2xl mx-auto mb-8">
          Join thousands of users tracking crypto with Crypto Pulse.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a
            href="/signup"
            className="bg-slate-900 text-cyan-400 px-6 py-3 rounded-lg font-bold text-lg hover:bg-slate-800 transition"
          >
            Sign Up Now
          </a>
          <a
            href="/login"
            className="border-2 border-slate-900 text-slate-900 px-6 py-3 rounded-lg font-bold text-lg hover:bg-slate-900 hover:text-cyan-400 transition"
          >
            Login
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-center text-slate-400 py-4 border-t border-slate-700">
        © 2025 Crypto Pulse. All Rights Reserved.
      </footer>
    </div>
  );
}
