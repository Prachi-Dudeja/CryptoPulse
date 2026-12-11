// src/pages/p2p.jsx  — Binance-style P2P marketplace
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/navbar";
import { isLoggedIn, getToken } from "../utils/auth";
import { gsap } from "gsap";

const API = "/api/p2p";
const COINS = ["BTC", "ETH", "DOGE", "SOL", "BNB", "XRP", "ADA", "AVAX", "USDT"];
const PAYMENT_METHODS = ["Bank Transfer", "UPI", "PayPal", "Wise", "IMPS", "NEFT", "Cash Deposit", "Other"];
const CURRENCIES = ["USD", "INR", "EUR", "GBP", "AUD", "SGD"];

function authFetch(url, opts = {}) {
  const token = getToken();
  return fetch(url, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });
}

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl font-semibold text-sm flex items-center gap-2 transition-all duration-300 ${toast.type === "error" ? "bg-red-500/95 border border-red-400 text-white" : "bg-green-500/95 border border-green-400 text-white"}`}>
      {toast.type === "error" ? "✕" : "✓"} {toast.message}
    </div>
  );
}

function Badge({ type }) {
  return type === "buy"
    ? <span className="px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-xs font-bold border border-green-500/30">BUY</span>
    : <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/30">SELL</span>;
}

function StatusBadge({ status }) {
  return status === "open"
    ? <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-bold border border-cyan-500/30">OPEN</span>
    : <span className="px-2 py-0.5 rounded-full bg-slate-600/40 text-slate-400 text-xs font-bold border border-slate-600/40">CLOSED</span>;
}

export default function P2P() {
  const [tab, setTab] = useState("market");   // market | myads | post
  const [adType, setAdType] = useState("buy");
  const [filterCoin, setFilterCoin] = useState("");
  const [ads, setAds] = useState([]);
  const [myAds, setMyAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [myLoading, setMyLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [editAd, setEditAd] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const tableRef = useRef([]);
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();

  // Form state
  const emptyForm = { type: "sell", coin_name: "Bitcoin", coin_symbol: "BTC", amount: "", price_per_unit: "", currency: "USD", min_order: "", max_order: "", payment_method: "Bank Transfer", notes: "" };
  const [form, setForm] = useState(emptyForm);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── LOAD market ads ─────────────────────────────────────────────────────
  const loadAds = async () => {
    setLoading(true);
    try {
      let url = `${API}?type=${adType}`;
      if (filterCoin) url += `&coin=${filterCoin}`;
      const res = await fetch(url);
      const data = await res.json();
      setAds(data.ads || []);
    } catch { showToast("Failed to load ads.", "error"); }
    finally { setLoading(false); }
  };

  // ── LOAD my ads ──────────────────────────────────────────────────────────
  const loadMyAds = async () => {
    if (!loggedIn) return;
    setMyLoading(true);
    try {
      const res = await authFetch(`${API}/my`);
      const data = await res.json();
      setMyAds(data.ads || []);
    } catch { showToast("Failed to load your ads.", "error"); }
    finally { setMyLoading(false); }
  };

  useEffect(() => { loadAds(); }, [adType, filterCoin]);
  useEffect(() => { if (tab === "myads") loadMyAds(); }, [tab]);

  // Animate table rows
  useEffect(() => {
    if (!loading && ads.length > 0) {
      const nodes = tableRef.current.filter(Boolean);
      if (nodes.length) gsap.fromTo(nodes, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.04, ease: "power2.out" });
    }
  }, [loading, ads]);

  // ── POST / UPDATE ad ─────────────────────────────────────────────────────
  const handleSubmitAd = async (e) => {
    e.preventDefault();
    if (!loggedIn) { navigate("/login"); return; }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        amount: parseFloat(form.amount),
        price_per_unit: parseFloat(form.price_per_unit),
        min_order: form.min_order ? parseFloat(form.min_order) : undefined,
        max_order: form.max_order ? parseFloat(form.max_order) : undefined,
      };

      let res;
      if (editAd) {
        res = await authFetch(`${API}/${editAd.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        res = await authFetch(API, { method: "POST", body: JSON.stringify(payload) });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      showToast(data.message);
      setForm(emptyForm);
      setEditAd(null);
      setTab("myads");
      loadMyAds();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  // ── DELETE ad ────────────────────────────────────────────────────────────
  const handleDelete = async (ad) => {
    if (!window.confirm("Delete this ad?")) return;
    setDeletingId(ad.id);
    try {
      const res = await authFetch(`${API}/${ad.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      showToast(data.message);
      setMyAds((prev) => prev.filter((a) => a.id !== ad.id));
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeletingId(null);
    }
  };

  // ── TOGGLE ad status ──────────────────────────────────────────────────────
  const handleToggleStatus = async (ad) => {
    const newStatus = ad.status === "open" ? "closed" : "open";
    try {
      const res = await authFetch(`${API}/${ad.id}`, { method: "PUT", body: JSON.stringify({ status: newStatus }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast(`Ad ${newStatus === "open" ? "reopened" : "closed"}.`);
      setMyAds((prev) => prev.map((a) => (a.id === ad.id ? data.ad : a)));
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const startEdit = (ad) => {
    setForm({ type: ad.type, coin_name: ad.coin_name, coin_symbol: ad.coin_symbol, amount: String(ad.amount), price_per_unit: String(ad.price_per_unit), currency: ad.currency || "USD", min_order: ad.min_order ? String(ad.min_order) : "", max_order: ad.max_order ? String(ad.max_order) : "", payment_method: ad.payment_method, notes: ad.notes || "" });
    setEditAd(ad);
    setTab("post");
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

  return (
    <div className="bg-slate-950 min-h-screen">
      <Navbar />
      <Toast toast={toast} />

      {/* Fixed background orbs */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-sm font-black text-white">P2</div>
            <h1 className="text-3xl font-black text-white">P2P <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Trading</span></h1>
          </div>
          <p className="text-slate-400 text-sm">Buy and sell crypto directly with other users — no intermediary, your terms.</p>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-1 p-1 bg-slate-800/60 rounded-xl border border-slate-700/50 w-fit mb-8">
          {[
            { key: "market", label: "📊 Marketplace" },
            { key: "myads",  label: "📋 My Ads",     auth: true },
            { key: "post",   label: loggedIn ? (editAd ? "✏️ Edit Ad" : "➕ Post Ad") : "➕ Post Ad", auth: true },
          ].map(({ key, label, auth }) => (
            <button
              key={key}
              onClick={() => { if (auth && !loggedIn) { navigate("/login"); return; } setTab(key); if (key !== "post") { setEditAd(null); setForm(emptyForm); } }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${tab === key ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow" : "text-slate-400 hover:text-slate-200"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ════ MARKETPLACE TAB ════ */}
        {tab === "market" && (
          <>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
              {/* Buy / Sell toggle */}
              <div className="flex gap-1 p-1 bg-slate-800/60 border border-slate-700/40 rounded-lg">
                <button onClick={() => setAdType("buy")} className={`px-4 py-1.5 rounded-md text-sm font-bold transition ${adType === "buy" ? "bg-green-500 text-white" : "text-slate-400 hover:text-green-400"}`}>Buy</button>
                <button onClick={() => setAdType("sell")} className={`px-4 py-1.5 rounded-md text-sm font-bold transition ${adType === "sell" ? "bg-red-500 text-white" : "text-slate-400 hover:text-red-400"}`}>Sell</button>
              </div>

              {/* Coin filter */}
              <select value={filterCoin} onChange={(e) => setFilterCoin(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-sm focus:outline-none focus:border-cyan-500">
                <option value="">All Coins</option>
                {COINS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <button onClick={loadAds} className="px-4 py-2 border border-cyan-500/40 text-cyan-400 rounded-lg text-sm font-semibold hover:bg-cyan-500/10 transition">↻ Refresh</button>
            </div>

            {/* Table */}
            {loading ? (
              <div className="text-center py-16"><div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" /><p className="text-slate-400">Loading ads…</p></div>
            ) : ads.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">📭</div>
                <p className="text-slate-400 text-lg font-semibold mb-2">No {adType} ads found</p>
                <p className="text-slate-500 text-sm mb-6">Be the first to post one!</p>
                {loggedIn ? <button onClick={() => setTab("post")} className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/30 transition">Post an Ad</button>
                  : <Link to="/login" className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-bold inline-block">Login to Post</Link>}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-700/50">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-800/80 text-slate-400 uppercase text-xs tracking-wider">
                      <th className="px-5 py-3 text-left">Advertiser</th>
                      <th className="px-5 py-3 text-left">Coin</th>
                      <th className="px-5 py-3 text-right">Price / Unit</th>
                      <th className="px-5 py-3 text-right">Available</th>
                      <th className="px-5 py-3 text-left">Order Limit</th>
                      <th className="px-5 py-3 text-left">Payment</th>
                      <th className="px-5 py-3 text-left">Type</th>
                      <th className="px-5 py-3 text-left">Posted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ads.map((ad, idx) => (
                      <tr key={ad.id} ref={(el) => (tableRef.current[idx] = el)} className="border-t border-slate-700/30 hover:bg-slate-800/40 transition opacity-0">
                        <td className="px-5 py-4 font-semibold text-cyan-400">{ad.poster_name || "Trader"}</td>
                        <td className="px-5 py-4">
                          <span className="font-bold text-white">{ad.coin_symbol}</span>
                          <span className="text-slate-500 ml-1 text-xs">{ad.coin_name}</span>
                        </td>
                        <td className="px-5 py-4 text-right font-mono font-bold text-white">{ad.currency} {Number(ad.price_per_unit).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td className="px-5 py-4 text-right text-slate-200 font-mono">{Number(ad.amount).toLocaleString(undefined, { maximumFractionDigits: 6 })}</td>
                        <td className="px-5 py-4 text-slate-400 text-xs">{ad.min_order ? `${ad.currency} ${Number(ad.min_order).toLocaleString()}` : "—"} – {ad.max_order ? `${ad.currency} ${Number(ad.max_order).toLocaleString()}` : "—"}</td>
                        <td className="px-5 py-4"><span className="px-2 py-1 bg-slate-700/60 text-slate-300 rounded text-xs">{ad.payment_method}</span></td>
                        <td className="px-5 py-4"><Badge type={ad.type} /></td>
                        <td className="px-5 py-4 text-slate-500 text-xs">{fmtDate(ad.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ════ MY ADS TAB ════ */}
        {tab === "myads" && (
          <>
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold text-white">My Ads <span className="text-slate-500 text-base font-normal">({myAds.length})</span></h2>
              <button onClick={() => { setTab("post"); setEditAd(null); setForm(emptyForm); }} className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg hover:shadow-cyan-500/30 transition">➕ Post New Ad</button>
            </div>

            {myLoading ? (
              <div className="text-center py-16"><div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" /><p className="text-slate-400">Loading…</p></div>
            ) : myAds.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">📋</div>
                <p className="text-slate-400 text-lg font-semibold mb-2">No ads yet</p>
                <button onClick={() => setTab("post")} className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-bold mt-2">Post Your First Ad</button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {myAds.map((ad) => (
                  <div key={ad.id} className="bg-slate-800/60 border border-slate-700/40 rounded-xl p-5 hover:border-cyan-500/30 transition">
                    <div className="flex flex-wrap gap-3 items-start justify-between">
                      <div className="flex flex-wrap gap-3 items-center">
                        <Badge type={ad.type} />
                        <StatusBadge status={ad.status} />
                        <span className="text-white font-bold text-lg">{ad.coin_symbol}</span>
                        <span className="text-slate-400 text-sm">{ad.coin_name}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(ad)} className="px-3 py-1.5 text-xs font-semibold border border-cyan-400/40 text-cyan-400 rounded-lg hover:bg-cyan-400/10 transition">✏️ Edit</button>
                        <button onClick={() => handleToggleStatus(ad)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition border ${ad.status === "open" ? "border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/10" : "border-green-500/40 text-green-400 hover:bg-green-500/10"}`}>{ad.status === "open" ? "⏸ Close" : "▶ Reopen"}</button>
                        <button onClick={() => handleDelete(ad)} disabled={deletingId === ad.id} className="px-3 py-1.5 text-xs font-semibold border border-red-500/40 text-red-400 rounded-lg hover:bg-red-500/10 transition disabled:opacity-60">{deletingId === ad.id ? "…" : "🗑️ Delete"}</button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-700/30">
                      <div><p className="text-slate-500 text-xs mb-0.5">Price / Unit</p><p className="text-white font-mono font-bold">{ad.currency} {Number(ad.price_per_unit).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p></div>
                      <div><p className="text-slate-500 text-xs mb-0.5">Available</p><p className="text-white font-mono font-bold">{Number(ad.amount).toLocaleString(undefined, { maximumFractionDigits: 6 })}</p></div>
                      <div><p className="text-slate-500 text-xs mb-0.5">Order Limit</p><p className="text-white text-sm">{ad.min_order ? `${ad.currency} ${Number(ad.min_order).toLocaleString()}` : "—"} – {ad.max_order ? `${ad.currency} ${Number(ad.max_order).toLocaleString()}` : "—"}</p></div>
                      <div><p className="text-slate-500 text-xs mb-0.5">Payment</p><p className="text-white text-sm">{ad.payment_method}</p></div>
                    </div>
                    {ad.notes && <p className="text-slate-400 text-xs mt-3 italic border-t border-slate-700/30 pt-3">{ad.notes}</p>}
                    <p className="text-slate-600 text-xs mt-2">Posted {fmtDate(ad.created_at)}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ════ POST AD TAB ════ */}
        {tab === "post" && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-white mb-6">{editAd ? "✏️ Edit Your Ad" : "➕ Post a New P2P Ad"}</h2>
            <form onSubmit={handleSubmitAd} className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-6 space-y-5">

              {/* Type */}
              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2">I want to</label>
                <div className="flex gap-3">
                  {["buy", "sell"].map((t) => (
                    <button type="button" key={t} onClick={() => setForm((f) => ({ ...f, type: t }))} className={`flex-1 py-2.5 rounded-lg font-bold text-sm transition border ${form.type === t ? (t === "buy" ? "bg-green-500 border-green-500 text-white" : "bg-red-500 border-red-500 text-white") : "border-slate-600 text-slate-400 hover:border-slate-500"}`}>
                      {t === "buy" ? "🟢 BUY" : "🔴 SELL"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Coin */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-sm font-semibold mb-2">Cryptocurrency</label>
                  <select value={form.coin_symbol} onChange={(e) => { const opt = e.target.options[e.target.selectedIndex]; setForm((f) => ({ ...f, coin_symbol: e.target.value, coin_name: opt.dataset.name || e.target.value })); }} className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white focus:outline-none focus:border-cyan-500 text-sm">
                    {[["BTC","Bitcoin"],["ETH","Ethereum"],["DOGE","Dogecoin"],["SOL","Solana"],["BNB","BNB"],["XRP","XRP"],["ADA","Cardano"],["AVAX","Avalanche"],["USDT","Tether"]].map(([sym, name]) => (
                      <option key={sym} value={sym} data-name={name}>{sym} — {name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 text-sm font-semibold mb-2">Currency</label>
                  <select value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white focus:outline-none focus:border-cyan-500 text-sm">
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Amount & Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-sm font-semibold mb-2">Amount ({form.coin_symbol})</label>
                  <input type="number" step="any" min="0" required value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} placeholder="e.g. 0.5" className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-sm" />
                </div>
                <div>
                  <label className="block text-slate-300 text-sm font-semibold mb-2">Price per Unit ({form.currency})</label>
                  <input type="number" step="any" min="0" required value={form.price_per_unit} onChange={(e) => setForm((f) => ({ ...f, price_per_unit: e.target.value }))} placeholder="e.g. 95000" className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-sm" />
                </div>
              </div>

              {/* Order limits */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-sm font-semibold mb-2">Min Order ({form.currency}) <span className="text-slate-500 font-normal">(optional)</span></label>
                  <input type="number" step="any" min="0" value={form.min_order} onChange={(e) => setForm((f) => ({ ...f, min_order: e.target.value }))} placeholder="e.g. 100" className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-sm" />
                </div>
                <div>
                  <label className="block text-slate-300 text-sm font-semibold mb-2">Max Order ({form.currency}) <span className="text-slate-500 font-normal">(optional)</span></label>
                  <input type="number" step="any" min="0" value={form.max_order} onChange={(e) => setForm((f) => ({ ...f, max_order: e.target.value }))} placeholder="e.g. 10000" className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-sm" />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2">Payment Method</label>
                <select value={form.payment_method} onChange={(e) => setForm((f) => ({ ...f, payment_method: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white focus:outline-none focus:border-cyan-500 text-sm">
                  {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2">Remarks <span className="text-slate-500 font-normal">(optional · {form.notes.length}/500)</span></label>
                <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} maxLength={500} rows={3} placeholder="Trading terms, contact info, conditions…" className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none text-sm" />
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-lg hover:shadow-xl hover:shadow-cyan-500/30 transition disabled:opacity-60 disabled:cursor-not-allowed">
                  {submitting ? "Posting…" : editAd ? "Save Changes" : "Post Ad"}
                </button>
                {editAd && (
                  <button type="button" onClick={() => { setEditAd(null); setForm(emptyForm); setTab("myads"); }} className="px-5 py-3 bg-slate-700 text-white font-bold rounded-lg hover:bg-slate-600 transition">Cancel</button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-slate-900/50 border-t border-cyan-500/10 text-center text-slate-500 py-6 mt-12 text-sm">
        © 2025 Crypto Pulse · P2P trades are peer-to-peer and carry inherent counterparty risk.
      </footer>
    </div>
  );
}
