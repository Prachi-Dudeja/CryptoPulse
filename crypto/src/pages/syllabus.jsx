import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const weeks = [
  {
    week: "Week 1",
    days: "Days 1–4",
    color: "from-cyan-500 to-blue-500",
    icon: "⚙️",
    title: "Installing Node.js & Environment Setup",
    topics: [
      "Installing Node.js on Windows / macOS / Linux",
      "Setting up VS Code with Node.js extensions",
      "File handling module (fs) — read, write, append, delete",
      "Understanding file dependencies and module resolution",
      "Running your first Node.js script",
    ],
    badge: "Foundation",
  },
  {
    week: "Week 1",
    days: "Days 5–8",
    color: "from-blue-500 to-violet-500",
    icon: "🧠",
    title: "Understanding Node.js",
    topics: [
      "What is Node.js and how it works (event loop, V8 engine)",
      "Non-blocking I/O model explained",
      "Advantages: speed, scalability, single-threaded async",
      "Disadvantages: CPU-intensive tasks, callback complexity",
      "Comparison with PHP, Python, Ruby, Java",
    ],
    badge: "Concepts",
  },
  {
    week: "Week 2",
    days: "Days 9–12",
    color: "from-violet-500 to-purple-500",
    icon: "🌐",
    title: "HTTP Module, Modules & NPM",
    topics: [
      "Handling HTTP requests and responses manually",
      "Creating endpoints with Node's built-in HTTP module",
      "CommonJS modules (require / module.exports)",
      "ES Modules (import / export)",
      "NPM: installing, updating, removing packages",
      "Understanding package.json and node_modules",
    ],
    badge: "Core",
  },
  {
    week: "Week 2",
    days: "Days 13–16",
    color: "from-purple-500 to-pink-500",
    icon: "🚀",
    title: "Frameworks — Starting with Express.js",
    topics: [
      "Why use a framework? Express vs Fastify vs Koa vs Hapi",
      "Installing and setting up Express.js",
      "Creating your first Express server",
      "Middleware concept and how Express uses it",
      "express.json() and express.urlencoded() middleware",
      "Error handling middleware",
    ],
    badge: "Express",
  },
  {
    week: "Week 3",
    days: "Days 17–20",
    color: "from-pink-500 to-rose-500",
    icon: "📁",
    title: "Static Files, Routing & Response Methods",
    topics: [
      "Serving static files with express.static()",
      "Routing methods: GET, POST, PUT, DELETE, PATCH",
      "Route paths with strings and regex patterns",
      "Route parameters (:id) and query strings (?key=value)",
      "Route handlers and chained handlers",
      "Response methods: res.send(), res.json(), res.redirect()",
    ],
    badge: "Routing",
  },
  {
    week: "Week 3",
    days: "Days 21–24",
    color: "from-rose-500 to-orange-400",
    icon: "🛡️",
    title: "File Streams, Static Pages & Exceptions",
    topics: [
      "Handling static HTML pages with file streams",
      "fs.createReadStream() for large file serving",
      "Pipe streams to HTTP response",
      "try / catch in async route handlers",
      "Global error handling in Express",
      "404 and 500 error pages",
    ],
    badge: "Advanced",
  },
];

const resources = [
  { label: "Node.js Docs", url: "https://nodejs.org/en/docs", icon: "📗" },
  { label: "Express.js Guide", url: "https://expressjs.com/en/guide/routing.html", icon: "📘" },
  { label: "NPM Docs", url: "https://docs.npmjs.com", icon: "📦" },
  { label: "MDN HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP", icon: "🌍" },
];

export default function Syllabus() {
  const [activeWeek, setActiveWeek] = useState(null);
  const [visible, setVisible] = useState([]);
  const cardRefs = useRef([]);

  useEffect(() => {
    const observers = cardRefs.current.map((ref, i) => {
      if (!ref) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible((prev) => [...new Set([...prev, i])]);
          }
        },
        { threshold: 0.1 }
      );
      obs.observe(ref);
      return obs;
    });
    return () => observers.forEach((o) => o && o.disconnect());
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Navbar */}
      <header className="bg-slate-800 flex justify-between items-center px-6 py-4 border-b border-slate-700 sticky top-0 z-40">
        <h1 className="text-cyan-400 text-2xl font-bold">Crypto Pulse</h1>
        <nav className="hidden md:flex space-x-5 text-slate-100 font-medium">
          <Link to="/" className="hover:text-cyan-400 transition">Home</Link>
          <Link to="/features" className="hover:text-cyan-400 transition">Features</Link>
          <Link to="/about" className="hover:text-cyan-400 transition">About</Link>
          <Link to="/contact" className="hover:text-cyan-400 transition">Contact</Link>
          <Link to="/markets" className="hover:text-cyan-400 transition">Markets</Link>
          <Link to="/syllabus" className="text-cyan-400">Syllabus</Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-6 text-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <span className="inline-block px-4 py-1 bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 rounded-full text-sm font-semibold mb-4 tracking-wider uppercase">
            Sprint 1 — Node.js
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
            Node.js Curriculum
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            A structured 3-week sprint covering Node.js from environment setup
            to building REST APIs with Express.js.
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-8 mt-10">
            {[
              { label: "Weeks", value: "3" },
              { label: "Days", value: "24" },
              { label: "Topics", value: "30+" },
              { label: "Projects", value: "4" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-bold text-cyan-400">{s.value}</p>
                <p className="text-slate-400 text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Week filter buttons */}
      <div className="flex justify-center gap-3 px-6 py-6 flex-wrap">
        {["All", "Week 1", "Week 2", "Week 3"].map((w) => (
          <button
            key={w}
            onClick={() => setActiveWeek(w === "All" ? null : w)}
            className={`px-5 py-2 rounded-full text-sm font-semibold border transition ${
              (w === "All" && activeWeek === null) || activeWeek === w
                ? "bg-cyan-500 text-slate-900 border-cyan-500"
                : "bg-transparent border-slate-600 text-slate-300 hover:border-cyan-400 hover:text-cyan-400"
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      {/* Syllabus Cards */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="grid gap-6 md:grid-cols-2">
          {weeks
            .filter((w) => !activeWeek || w.week === activeWeek)
            .map((item, i) => (
              <div
                key={i}
                ref={(el) => (cardRefs.current[i] = el)}
                className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-lg hover:shadow-cyan-500/10 transition-all duration-500"
                style={{
                  opacity: visible.includes(i) ? 1 : 0,
                  transform: visible.includes(i) ? "translateY(0)" : "translateY(30px)",
                  transition: `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`,
                }}
              >
                {/* Card top gradient bar */}
                <div className={`h-1 w-full bg-gradient-to-r ${item.color}`} />

                <div className="p-6">
                  {/* Header row */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{item.icon}</div>
                      <div>
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                          {item.week} · {item.days}
                        </p>
                        <h3 className="text-lg font-bold text-white mt-0.5">{item.title}</h3>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full bg-gradient-to-r ${item.color} text-white shrink-0 ml-2`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  {/* Topics list */}
                  <ul className="space-y-2">
                    {item.topics.map((t, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-slate-300">
                        <span className="text-cyan-400 mt-0.5 shrink-0">▸</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Progress timeline */}
      <section className="max-w-4xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold text-cyan-400 mb-8 text-center">Sprint Timeline</h2>
        <div className="relative">
          {/* vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-700" />
          <div className="space-y-6">
            {[
              { label: "Days 1–4", title: "Environment Setup & File Handling", done: true },
              { label: "Days 5–8", title: "Node.js Internals & Language Comparison", done: true },
              { label: "Days 9–12", title: "HTTP Module, Modules & NPM", done: false },
              { label: "Days 13–16", title: "Frameworks & Express.js", done: false },
              { label: "Days 17–20", title: "Static Files, Routing & Response Methods", done: false },
              { label: "Days 21–24", title: "File Streams, Static Pages & Exceptions", done: false },
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-5 pl-14 relative">
                <div
                  className={`absolute left-4 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    step.done
                      ? "bg-cyan-500 border-cyan-500"
                      : "bg-slate-900 border-slate-600"
                  }`}
                >
                  {step.done && (
                    <svg className="w-3 h-3 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{step.label}</p>
                  <p className={`font-semibold mt-0.5 ${step.done ? "text-cyan-400" : "text-slate-300"}`}>
                    {step.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resources */}
      <section className="max-w-4xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold text-cyan-400 mb-6 text-center">Useful Resources</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {resources.map((r, i) => (
            <a
              key={i}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center hover:border-cyan-400 hover:-translate-y-1 transition-all group"
            >
              <div className="text-3xl mb-2">{r.icon}</div>
              <p className="text-sm font-semibold text-slate-300 group-hover:text-cyan-400 transition">{r.label}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-center text-slate-400 py-4 border-t border-slate-700">
        © 2025 Crypto Pulse. All Rights Reserved.
      </footer>
    </div>
  );
}