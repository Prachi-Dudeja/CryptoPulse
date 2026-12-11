// src/components/Navbar.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getUser, isLoggedIn, logout } from "../utils/auth";
import { gsap } from "gsap";

export default function Navbar() {
  const [logged, setLogged] = useState(isLoggedIn());
  const [user, setUser] = useState(getUser());
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Animate navbar on route change
  useEffect(() => {
    gsap.fromTo(
      ".nav-wrap",
      { y: -12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
    );
  }, [location.pathname]);

  // Listen for storage changes (login/logout)
  useEffect(() => {
    const handler = () => {
      const newLoggedStatus = isLoggedIn();
      const newUser = getUser();
      setLogged(newLoggedStatus);
      setUser(newUser);
    };

    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const handleLogout = () => {
    logout();
    setLogged(false);
    setUser(null);
    setMobileOpen(false);
    navigate("/", { replace: true });
  };

  const navLinks = [
    { label: "Home",     path: "/" },
    { label: "Markets",  path: "/markets" },
    { label: "P2P",      path: "/p2p" },
    { label: "Features", path: "/features" },
    { label: "About",    path: "/about" },
    { label: "Contact",  path: "/contact" },
  ];

  // Watchlist link only for logged-in users
  const authNavLinks = logged ? [{ label: "⭐ Watchlist", path: "/watchlist" }] : [];

  const allLinks = [...navLinks, ...authNavLinks];

  return (
    <header className="nav-wrap bg-slate-800 flex justify-between items-center px-6 py-4 border-b border-slate-700 sticky top-0 z-50">
      {/* Logo */}
      <Link to="/" className="text-cyan-400 text-2xl font-bold hover:text-cyan-300 transition">
        Crypto Pulse
      </Link>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex space-x-6 text-slate-100 font-medium items-center flex-1 ml-12">
        {allLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`hover:text-cyan-400 transition ${
              location.pathname === link.path ? "text-cyan-400" : "text-slate-100"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* Auth Section */}
      <div className="flex items-center gap-4">
        {!logged ? (
          <div className="hidden sm:flex gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="px-4 py-2 bg-cyan-500 text-slate-900 rounded-lg font-semibold hover:bg-cyan-400 transition shadow-lg hover:shadow-cyan-500/50"
            >
              Sign Up
            </Link>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-4">
            <span className="text-slate-300">
              Hi, <span className="text-cyan-400 font-semibold">{user?.name || "Trader"}</span>
            </span>
            <Link
              to="/profile"
              className={`px-3 py-2 rounded-lg font-semibold transition ${
                location.pathname === "/profile"
                  ? "bg-cyan-500 text-slate-900"
                  : "border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-slate-900"
              }`}
            >
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-2 text-slate-200 hover:text-red-400 transition font-medium"
            >
              Logout
            </button>
          </div>
        )}

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden flex flex-col gap-1.5 p-2"
          aria-label="Toggle menu"
        >
          <div className={`w-6 h-0.5 bg-cyan-400 transition ${mobileOpen ? "rotate-45 translate-y-2" : ""}`} />
          <div className={`w-6 h-0.5 bg-cyan-400 transition ${mobileOpen ? "opacity-0" : ""}`} />
          <div className={`w-6 h-0.5 bg-cyan-400 transition ${mobileOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="absolute top-full left-0 right-0 bg-slate-900 border-b border-slate-700 p-4 md:hidden flex flex-col gap-3">
          {allLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className={`px-4 py-2 rounded transition ${
                location.pathname === link.path
                  ? "bg-cyan-500/20 text-cyan-400"
                  : "text-slate-100 hover:text-cyan-400"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <hr className="border-slate-700 my-2" />

          {!logged ? (
            <>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 text-cyan-400 hover:text-cyan-300 transition font-medium"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 bg-cyan-500 text-slate-900 rounded-lg font-semibold hover:bg-cyan-400 transition text-center"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 border border-cyan-400 text-cyan-400 rounded-lg hover:bg-cyan-400 hover:text-slate-900 transition font-semibold text-center"
              >
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-slate-200 hover:text-red-400 transition font-medium text-left"
              >
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
