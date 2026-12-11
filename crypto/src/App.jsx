import React from "react";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/home.jsx";
import Features from "./pages/features.jsx";
import About from "./pages/about.jsx";
import Contact from "./pages/contact.jsx";
import Login from "./pages/login.jsx";
import SignUp from "./pages/signup.jsx";
import Profile from "./pages/profile.jsx";
import Markets from "./pages/markets.jsx";
import Watchlist from "./pages/watchlist.jsx";
import P2P from "./pages/p2p.jsx";
import ProtectedRoute from "./components/protectedroute.jsx";
import Syllabus from "./pages/syllabus";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/features" element={<Features />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/markets" element={<Markets />} />
      <Route path="/p2p" element={<P2P />} />
      <Route path="/syllabus" element={<Syllabus />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/watchlist"
        element={
          <ProtectedRoute>
            <Watchlist />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
