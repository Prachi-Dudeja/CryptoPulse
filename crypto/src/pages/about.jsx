import React from "react";
import Navbar from "../components/navbar";
export default function About() {
  const aboutCards = [
    {
      icon: "🚀",
      title: "Our Mission",
      description: "To simplify cryptocurrency tracking with real-time accuracy and a seamless experience.",
    },
    {
      icon: "🌍",
      title: "Our Vision",
      description: "Making crypto accessible to everyone through smart analytics and user-friendly design.",
    },
    {
      icon: "👨‍💻",
      title: "Our Team",
      description: "Crypto enthusiasts, developers, and designers passionate about blockchain technology.",
    },
  ];

  return (
    <>
      {/* Header */}
        <Navbar/>

      {/* Hero Section */}
      <section className="text-center py-20 bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-900">
        <h2 className="text-5xl font-extrabold mb-4">About Crypto Pulse</h2>
        <p className="text-xl max-w-2xl mx-auto">
          Empowering users with real-time insights into the crypto world.
        </p>
      </section>

      {/* About Content */}
      <section className="max-w-6xl mx-auto px-6 py-16 grid gap-6 sm:grid-cols-1 lg:grid-cols-3">
        {aboutCards.map((card, index) => (
          <div
            key={index}
            className="bg-slate-800 rounded-xl p-6 shadow-lg hover:-translate-y-1 hover:shadow-cyan-500/20 transition"
          >
            <h3 className="text-cyan-400 text-2xl font-semibold mb-4">
              {card.icon} {card.title}
            </h3>
            <p className="text-slate-300 leading-relaxed">{card.description}</p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-center text-slate-400 py-4 border-t border-slate-700">
        © 2025 Crypto Pulse. All Rights Reserved.
      </footer>
    </>
  );
}