// src/pages/profile.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/navbar";
import { getUser, fetchProfile, saveUser, updateProfile } from "../utils/auth";

export default function Profile() {
  const [user, setUser] = useState({ name: "Guest User", email: "guest@example.com" });
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: "", email: "" });
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Try to fetch from backend
        const profileData = await fetchProfile();
        setUser(profileData);
        saveUser(profileData); // cache locally
      } catch (err) {
        // Fall back to locally-stored data
        console.warn("Could not fetch profile from server, using local data:", err.message);
        const u = getUser();
        if (u) setUser(u);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleEditChange = (e) => {
    setEditData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveProfile = async () => {
    if (!editData.name.trim() || !editData.email.trim()) {
      setProfileMsg({ text: "Name and email are required.", type: "error" });
      return;
    }
    try {
      setSaving(true);
      setProfileMsg(null);
      const updated = await updateProfile(editData.name.trim(), editData.email.trim());
      setUser(updated);
      saveUser(updated);
      setIsEditing(false);
      setProfileMsg({ text: "Profile updated successfully!", type: "success" });
      setTimeout(() => setProfileMsg(null), 3000);
    } catch (err) {
      setProfileMsg({ text: err.message || "Failed to update profile.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const memberYear = user.created_at
    ? new Date(user.created_at).getFullYear()
    : new Date().getFullYear();

  return (
    <>
      <div className="bg-slate-950 min-h-screen">
        <Navbar />

        <div className="max-w-2xl mx-auto py-12 px-6">
          {loading ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400">Loading profile…</p>
            </div>
          ) : (
            <>
              {/* Profile Card */}
              <div className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
                <div className="h-32 bg-gradient-to-r from-cyan-500 to-blue-500" />
                <div className="px-8 pb-8 -mt-16 text-center">
                  {/* Avatar */}
                  <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg border-4 border-slate-800">
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </div>

                  {/* Feedback message */}
                  {profileMsg && (
                    <div
                      className={`mt-4 px-4 py-2 rounded-lg text-sm font-semibold ${
                        profileMsg.type === "error"
                          ? "bg-red-500/20 text-red-400 border border-red-500/40"
                          : "bg-green-500/20 text-green-400 border border-green-500/40"
                      }`}
                    >
                      {profileMsg.text}
                    </div>
                  )}

                  {!isEditing ? (
                    /* ── View Mode ── */
                    <>
                      <h2 className="text-3xl font-bold text-white mt-4">{user?.name}</h2>
                      <p className="text-cyan-400">{user?.email}</p>

                      {/* Stats grid */}
                      <div className="grid grid-cols-3 gap-4 my-8">
                        <div className="bg-slate-700/50 rounded-lg p-4">
                          <p className="text-slate-400 text-sm mb-1">Member Since</p>
                          <p className="text-cyan-400 font-bold">{memberYear}</p>
                        </div>
                        <div className="bg-slate-700/50 rounded-lg p-4">
                          <p className="text-slate-400 text-sm mb-1">Status</p>
                          <p className="text-green-400 font-bold">Active</p>
                        </div>
                        <div className="bg-slate-700/50 rounded-lg p-4">
                          <p className="text-slate-400 text-sm mb-1">Watchlist</p>
                          <Link
                            to="/watchlist"
                            className="text-cyan-400 font-bold hover:text-cyan-300 transition"
                          >
                            View ⭐
                          </Link>
                        </div>
                      </div>

                      {/* Account Details */}
                      <div className="bg-slate-700/30 rounded-lg p-6 text-left mb-6">
                        <h3 className="text-cyan-400 font-bold text-lg mb-4">Account Details</h3>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Full Name:</span>
                            <span className="text-white font-medium">{user?.name}</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-600 pt-3">
                            <span className="text-slate-400">Email:</span>
                            <span className="text-white font-medium">{user?.email}</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-600 pt-3">
                            <span className="text-slate-400">Account Type:</span>
                            <span className="text-white font-medium">Standard</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-600 pt-3">
                            <span className="text-slate-400">Verification:</span>
                            <span className="text-green-400 font-medium">✓ Verified</span>
                          </div>
                        </div>
                      </div>

                      {/* Edit Profile button */}
                      <button
                        onClick={() => {
                          setIsEditing(true);
                          setEditData({ name: user?.name || "", email: user?.email || "" });
                          setProfileMsg(null);
                        }}
                        className="w-full px-6 py-3 bg-cyan-500 text-white rounded-lg font-bold hover:bg-cyan-600 transition"
                      >
                        Edit Profile
                      </button>
                    </>
                  ) : (
                    /* ── Edit Mode ── */
                    <div className="space-y-5 py-6 text-left">
                      <h2 className="text-xl font-bold text-white text-center mt-4">Edit Profile</h2>

                      <div>
                        <label className="block text-slate-300 font-medium mb-2 text-sm">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={editData.name}
                          onChange={handleEditChange}
                          className="w-full px-4 py-3 rounded-lg border border-slate-600 bg-slate-900 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50"
                          placeholder="Your full name"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-300 font-medium mb-2 text-sm">
                          Email
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={editData.email}
                          onChange={handleEditChange}
                          className="w-full px-4 py-3 rounded-lg border border-slate-600 bg-slate-900 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50"
                          placeholder="your@email.com"
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={handleSaveProfile}
                          disabled={saving}
                          className="flex-1 px-6 py-3 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {saving ? "Saving…" : "Save Changes"}
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(false);
                            setProfileMsg(null);
                          }}
                          className="flex-1 px-6 py-3 bg-slate-600 text-white rounded-lg font-bold hover:bg-slate-700 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Links */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <Link
                  to="/markets"
                  className="bg-slate-800 rounded-lg p-6 text-center hover:bg-slate-700 transition border border-slate-700 hover:border-cyan-400"
                >
                  <p className="text-cyan-400 text-2xl mb-2">📊</p>
                  <p className="text-white font-bold">View Markets</p>
                </Link>
                <Link
                  to="/watchlist"
                  className="bg-slate-800 rounded-lg p-6 text-center hover:bg-slate-700 transition border border-slate-700 hover:border-cyan-400"
                >
                  <p className="text-cyan-400 text-2xl mb-2">⭐</p>
                  <p className="text-white font-bold">My Watchlist</p>
                </Link>
              </div>
            </>
          )}
        </div>

        <footer className="bg-slate-800 text-center text-slate-400 py-4 border-t border-slate-700">
          © 2025 Crypto Pulse. All Rights Reserved.
        </footer>
      </div>
    </>
  );
}
