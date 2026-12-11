// src/pages/watchlist.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/navbar";
import {
  isLoggedIn,
  fetchWatchlist,
  updateWatchlistNotes,
  removeFromWatchlist,
} from "../utils/auth";
import { gsap } from "gsap";

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editNotes, setEditNotes] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null); // { message, type: 'success'|'error' }
  const listRef = useRef([]);
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoggedIn()) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // Show toast notification
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── READ: Load watchlist from backend ──────────────────────────────────
  const loadWatchlist = async () => {
    try {
      setLoading(true);
      setError(null);
      const items = await fetchWatchlist();
      setWatchlist(items);
    } catch (err) {
      const msg = err.message || "Failed to load watchlist.";
      // If session expired, auto.js already cleared localStorage — redirect to login
      if (msg.includes("Session expired") || msg.includes("log in")) {
        showToast("Session expired. Please log in again.", "error");
        setTimeout(() => navigate("/login", { replace: true }), 1500);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWatchlist();
  }, []);

  // Animate cards after load
  useEffect(() => {
    if (!loading && watchlist.length > 0) {
      const nodes = listRef.current.filter(Boolean);
      if (nodes.length) {
        gsap.fromTo(
          nodes,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            ease: "power2.out",
            stagger: 0.07,
            delay: 0.05,
          }
        );
      }
    }
  }, [loading, watchlist.length]);

  // ── UPDATE: Save notes ─────────────────────────────────────────────────
  const handleSaveNotes = async (entry) => {
    if (editNotes.length > 500) {
      showToast("Notes must be 500 characters or fewer.", "error");
      return;
    }
    try {
      setSavingId(entry.id);
      const result = await updateWatchlistNotes(entry.id, editNotes);
      setWatchlist((prev) =>
        prev.map((item) => (item.id === entry.id ? result.item : item))
      );
      setEditingId(null);
      showToast("Notes updated successfully!");
    } catch (err) {
      const msg = err.message || "Failed to update notes.";
      showToast(msg, "error");
      if (msg.includes("Session expired") || msg.includes("log in")) {
        setTimeout(() => navigate("/login", { replace: true }), 1500);
      }
    } finally {
      setSavingId(null);
    }
  };

  // ── DELETE: Remove from watchlist ──────────────────────────────────────
  const handleDelete = async (entry) => {
    if (!window.confirm(`Remove ${entry.coin_name} from your watchlist?`)) return;
    try {
      setDeletingId(entry.id);
      await removeFromWatchlist(entry.id);
      setWatchlist((prev) => prev.filter((item) => item.id !== entry.id));
      showToast(`${entry.coin_name} removed from watchlist.`);
    } catch (err) {
      const msg = err.message || "Failed to remove coin.";
      showToast(msg, "error");
      if (msg.includes("Session expired") || msg.includes("log in")) {
        setTimeout(() => navigate("/login", { replace: true }), 1500);
      }
    } finally {
      setDeletingId(null);
    }
  };

  // Start editing notes
  const startEdit = (entry) => {
    setEditingId(entry.id);
    setEditNotes(entry.notes || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditNotes("");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen">
      <Navbar />

      {/* Animated background orbs */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed top-20 right-6 z-50 px-6 py-3 rounded-lg shadow-xl font-semibold text-sm transition-all duration-300 ${
            toast.type === "error"
              ? "bg-red-500/90 text-white border border-red-400"
              : "bg-green-500/90 text-white border border-green-400"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              ⭐ My{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                Watchlist
              </span>
            </h1>
            <p className="text-slate-400 mt-1 text-sm">
              Track the cryptocurrencies you care about most.
            </p>
          </div>
          <Link
            to="/markets"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-900 rounded-lg font-semibold hover:shadow-lg hover:shadow-cyan-500/40 transition-all duration-300 text-sm"
          >
            + Add from Markets
          </Link>
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="text-center py-24">
            <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Loading your watchlist…</p>
          </div>
        ) : error ? (
          /* Error state */
          <div className="text-center py-24">
            <div className="text-5xl mb-4">⚠️</div>
            <p className="text-red-400 font-semibold mb-2">{error}</p>
            <button
              onClick={loadWatchlist}
              className="mt-4 px-6 py-2 border border-cyan-400 text-cyan-400 rounded-lg hover:bg-cyan-400 hover:text-slate-900 transition font-semibold"
            >
              Retry
            </button>
          </div>
        ) : watchlist.length === 0 ? (
          /* Empty state */
          <div className="text-center py-24">
            <div className="text-6xl mb-6">📭</div>
            <h2 className="text-xl font-bold text-white mb-2">Your watchlist is empty</h2>
            <p className="text-slate-400 mb-6">
              Browse the markets and star the coins you want to track.
            </p>
            <Link
              to="/markets"
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-900 rounded-lg font-bold hover:shadow-xl hover:shadow-cyan-500/40 transition-all duration-300"
            >
              Explore Markets
            </Link>
          </div>
        ) : (
          <>
            {/* Coin count */}
            <p className="text-slate-400 text-sm mb-5">
              {watchlist.length} coin{watchlist.length !== 1 ? "s" : ""} tracked
            </p>

            {/* Watchlist cards */}
            <div className="flex flex-col gap-4">
              {watchlist.map((entry, idx) => (
                <div
                  key={entry.id}
                  ref={(el) => (listRef.current[idx] = el)}
                  className="bg-slate-800/80 backdrop-blur border border-slate-700 rounded-xl p-5 hover:border-cyan-500/40 transition-all duration-300"
                  style={{ opacity: 0 }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Coin identity */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {entry.coin_image ? (
                        <img
                          src={entry.coin_image}
                          alt={entry.coin_name}
                          className="w-10 h-10 rounded-full flex-shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-sm flex-shrink-0">
                          {entry.coin_symbol?.[0] || "?"}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-white font-bold truncate">{entry.coin_name}</h3>
                        <span className="text-slate-400 text-xs">{entry.coin_symbol}</span>
                      </div>
                    </div>

                    {/* Date added */}
                    <div className="flex-shrink-0 text-right">
                      <span className="text-slate-500 text-xs">
                        Added {formatDate(entry.added_at)}
                      </span>
                    </div>
                  </div>

                  {/* Notes section */}
                  <div className="mt-4 pt-4 border-t border-slate-700/60">
                    {editingId === entry.id ? (
                      /* Edit mode */
                      <div className="space-y-3">
                        <label className="block text-slate-300 text-sm font-medium">
                          Notes
                          <span className="text-slate-500 ml-2 text-xs">
                            ({editNotes.length}/500)
                          </span>
                        </label>
                        <textarea
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          maxLength={500}
                          rows={3}
                          placeholder="Add your notes about this coin…"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50 resize-none text-sm"
                        />
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleSaveNotes(entry)}
                            disabled={savingId === entry.id}
                            className="px-5 py-2 bg-cyan-500 text-slate-900 rounded-lg font-semibold text-sm hover:bg-cyan-400 transition disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {savingId === entry.id ? "Saving…" : "Save Notes"}
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="px-5 py-2 bg-slate-700 text-slate-200 rounded-lg font-semibold text-sm hover:bg-slate-600 transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Display mode */
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          {entry.notes ? (
                            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap break-words">
                              {entry.notes}
                            </p>
                          ) : (
                            <p className="text-slate-500 text-sm italic">
                              No notes yet — click Edit to add one.
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => startEdit(entry)}
                            className="px-3 py-1.5 text-xs font-semibold border border-cyan-400/50 text-cyan-400 rounded-lg hover:bg-cyan-400/10 transition"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDelete(entry)}
                            disabled={deletingId === entry.id}
                            className="px-3 py-1.5 text-xs font-semibold border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/10 transition disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {deletingId === entry.id ? "…" : "🗑️ Remove"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-slate-900/50 backdrop-blur border-t border-cyan-500/10 text-center text-slate-500 py-6 mt-10">
        <p>© 2025 Crypto Pulse. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
