// import React, { useState, useEffect, useRef } from "react";
// import { Link } from "react-router-dom";
// import Navbar from "../components/navbar";
// import gsap from "gsap";

// export default function Markets() {
//   const [coins, setCoins] = useState([]);
//   const [filteredCoins, setFilteredCoins] = useState([]);
//   const [search, setSearch] = useState("");
//   const [perPage, setPerPage] = useState(20);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [showSplash, setShowSplash] = useState(true);
//   const [selectedCoin, setSelectedCoin] = useState(null);
//   const [coinChartData, setCoinChartData] = useState(null);
//   const [chartLoading, setChartLoading] = useState(false);
//   const chartRef = useRef(null);
//   const chartInstance = useRef(null);
//   const bitcoinRef = useRef(null);
//   const modalChartRef = useRef(null);
//   const modalChartInstance = useRef(null);

//   // Format large numbers
//   const formatNumber = (n) => {
//     if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
//     if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
//     if (n >= 1e3) return (n / 1e3).toFixed(2) + "K";
//     return n.toFixed(2);
//   };

//   // Fetch crypto markets data
//   const fetchMarkets = async (per_page = 20) => {
//     try {
//       const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${per_page}&page=1&sparkline=false&price_change_percentage=24h`;
//       const res = await fetch(url);
//       if (!res.ok) throw new Error("API error " + res.status);
//       return await res.json();
//     } catch (err) {
//       console.error("Fetch error:", err);
//       throw err;
//     }
//   };

//   // Fetch individual coin chart data
//   const fetchCoinChartData = async (coinId) => {
//     try {
//       setChartLoading(true);
//       const chartUrl = `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=365`;
//       const res = await fetch(chartUrl);
//       if (!res.ok) throw new Error("Chart data unavailable");
//       const data = await res.json();
//       return data;
//     } catch (err) {
//       console.log("Chart fetch failed:", err);
//       throw err;
//     } finally {
//       setChartLoading(false);
//     }
//   };

//   // Create chart for modal - COMPLETELY REWRITTEN
//   const createModalChart = (chartData) => {
//     if (!chartData || !chartData.prices || !window.Chart) {
//       console.log("Missing data or Chart.js");
//       return;
//     }

//     try {
//       // Destroy old chart
//       if (modalChartInstance.current) {
//         modalChartInstance.current.destroy();
//         modalChartInstance.current = null;
//       }

//       // Wait for canvas to be ready
//       if (!modalChartRef.current) {
//         console.log("Canvas not ready");
//         return;
//       }

//       const prices = chartData.prices;
//       const labels = prices.map((p) => {
//         const date = new Date(p[0]);
//         return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
//       });
//       const values = prices.map((p) => p[1]);

//       const ctx = modalChartRef.current.getContext("2d");

//       // Create gradient
//       const gradient = ctx.createLinearGradient(0, 0, 0, 400);
//       gradient.addColorStop(0, "rgba(6, 182, 212, 0.5)");
//       gradient.addColorStop(1, "rgba(6, 182, 212, 0)");

//       modalChartInstance.current = new window.Chart(ctx, {
//         type: "line",
//         data: {
//           labels: labels,
//           datasets: [
//             {
//               label: `${selectedCoin?.name} Price (USD)`,
//               data: values,
//               borderColor: "#06b6d4",
//               backgroundColor: gradient,
//               borderWidth: 3,
//               tension: 0.4,
//               fill: true,
//               pointRadius: 2,
//               pointBackgroundColor: "#06b6d4",
//               pointBorderColor: "#fff",
//               pointBorderWidth: 1,
//               pointHoverRadius: 8,
//               pointHoverBackgroundColor: "#06b6d4",
//               cubicInterpolationMode: "monotone",
//             },
//           ],
//         },
//         options: {
//           responsive: true,
//           maintainAspectRatio: true,
//           animation: {
//             duration: 750,
//           },
//           interaction: {
//             mode: "nearest",
//             intersect: false,
//           },
//           plugins: {
//             legend: {
//               display: true,
//               labels: {
//                 color: "#e0e0e0",
//                 font: { size: 14, weight: "600" },
//                 padding: 20,
//                 usePointStyle: true,
//               },
//             },
//             tooltip: {
//               enabled: true,
//               backgroundColor: "rgba(15, 23, 42, 0.9)",
//               titleColor: "#06b6d4",
//               bodyColor: "#fff",
//               borderColor: "#06b6d4",
//               borderWidth: 2,
//               padding: 15,
//               cornerRadius: 10,
//               displayColors: false,
//               bodyFont: { size: 13 },
//               titleFont: { size: 14, weight: "bold" },
//               callbacks: {
//                 title: (context) => context[0].label || "",
//                 label: (context) => {
//                   const value = context.parsed.y;
//                   return (
//                     "Price: $" +
//                     value.toLocaleString(undefined, {
//                       minimumFractionDigits: 2,
//                       maximumFractionDigits: 2,
//                     })
//                   );
//                 },
//               },
//             },
//           },
//           scales: {
//             y: {
//               beginAtZero: false,
//               ticks: {
//                 color: "#e0e0e0",
//                 font: { size: 12 },
//                 padding: 10,
//                 callback: (value) =>
//                   "$" +
//                   value.toLocaleString(undefined, {
//                     minimumFractionDigits: 0,
//                     maximumFractionDigits: 0,
//                   }),
//               },
//               grid: {
//                 color: "rgba(148, 163, 184, 0.1)",
//                 drawBorder: false,
//                 drawTicks: false,
//               },
//             },
//             x: {
//               ticks: {
//                 color: "#e0e0e0",
//                 font: { size: 11 },
//                 maxRotation: 0,
//                 padding: 10,
//               },
//               grid: {
//                 display: false,
//                 drawBorder: false,
//               },
//             },
//           },
//         },
//       });

//       console.log("Chart created successfully!");
//     } catch (error) {
//       console.error("Chart error:", error);
//     }
//   };

//   // Handle coin card click
//   const handleCoinClick = async (coin) => {
//     setSelectedCoin(coin);
//     setCoinChartData(null);
//     try {
//       const data = await fetchCoinChartData(coin.id);
//       setCoinChartData(data);
//     } catch (err) {
//       console.error("Failed to fetch coin chart:", err);
//     }
//   };

//   // Close modal
//   const closeModal = () => {
//     setSelectedCoin(null);
//     setCoinChartData(null);
//     if (modalChartInstance.current) {
//       modalChartInstance.current.destroy();
//       modalChartInstance.current = null;
//     }
//   };

//   // Calculate min, max, current
//   const getChartStats = () => {
//     if (!coinChartData || !coinChartData.prices) return null;
//     const prices = coinChartData.prices.map((p) => p[1]);
//     const min = Math.min(...prices);
//     const max = Math.max(...prices);
//     const current = selectedCoin?.current_price || 0;
//     return { min, max, current };
//   };

//   // Create Bitcoin chart
//   const createBitcoinChart = async (marketData) => {
//     const btcData = marketData.find((c) => c.id === "bitcoin");
//     if (!btcData) return;

//     try {
//       const chartUrl = `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=7`;
//       const res = await fetch(chartUrl);
//       if (!res.ok) throw new Error("Chart data unavailable");

//       const chartData = await res.json();
//       const prices = chartData.prices;

//       const labels = prices.map((p) => {
//         const date = new Date(p[0]);
//         return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
//       });
//       const values = prices.map((p) => p[1]);

//       if (chartInstance.current) {
//         chartInstance.current.destroy();
//       }

//       if (chartRef.current && window.Chart) {
//         const ctx = chartRef.current.getContext("2d");
//         chartInstance.current = new window.Chart(ctx, {
//           type: "line",
//           data: {
//             labels: labels,
//             datasets: [
//               {
//                 label: "Bitcoin Price (USD)",
//                 data: values,
//                 borderColor: "#4fc3f7",
//                 backgroundColor: "rgba(79, 195, 247, 0.1)",
//                 tension: 0.4,
//                 fill: true,
//               },
//             ],
//           },
//           options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//               legend: {
//                 display: true,
//                 labels: {
//                   color: "#e0e0e0",
//                 },
//               },
//             },
//             scales: {
//               y: {
//                 ticks: {
//                   color: "#e0e0e0",
//                   callback: function (value) {
//                     return "$" + value.toLocaleString();
//                   },
//                 },
//                 grid: {
//                   color: "rgba(255, 255, 255, 0.1)",
//                 },
//               },
//               x: {
//                 ticks: {
//                   color: "#e0e0e0",
//                 },
//                 grid: {
//                   color: "rgba(255, 255, 255, 0.1)",
//                 },
//               },
//             },
//           },
//         });
//       }
//     } catch (err) {
//       console.log("Chart creation failed:", err);
//     }
//   };

//   // Load markets data
//   const loadAndRender = async () => {
//     try {
//       const data = await fetchMarkets(perPage);
//       setCoins(data);
//       setFilteredCoins(data);
//       createBitcoinChart(data);
//       setError(null);
//     } catch (err) {
//       setError("Failed to load data. Please try again later.");
//       console.error("Load error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // GSAP Animation
//   useEffect(() => {
//     if (showSplash && bitcoinRef.current) {
//       gsap.set(bitcoinRef.current.parentElement, {
//         perspective: 1200,
//       });

//       gsap.set(bitcoinRef.current, {
//         y: 300,
//         scale: 0.3,
//         rotationY: 0,
//         opacity: 0,
//       });

//       const tl = gsap.timeline({
//         onComplete: () => {
//           setShowSplash(false);
//         },
//       });

//       tl.to(
//         bitcoinRef.current,
//         {
//           y: 0,
//           scale: 1,
//           opacity: 1,
//           duration: 0.8,
//           ease: "power2.out",
//         },
//         0
//       )
//         .to(
//           bitcoinRef.current,
//           {
//             rotationY: 360,
//             duration: 1,
//             ease: "power1.inOut",
//           },
//           0.8
//         )
//         .to(
//           bitcoinRef.current,
//           {
//             opacity: 0,
//             duration: 0.4,
//             ease: "power2.in",
//           },
//           2.6
//         );
//     }
//   }, [showSplash]);

//   // Initial load and splash screen
//   useEffect(() => {
//     loadAndRender();

//     const interval = setInterval(loadAndRender, 30000);

//     return () => {
//       clearInterval(interval);
//     };
//   }, [perPage]);

//   // Handle search
//   useEffect(() => {
//     const q = search.trim().toLowerCase();
//     if (!q) {
//       setFilteredCoins(coins);
//     } else {
//       const filtered = coins.filter(
//         (c) =>
//           c.id.includes(q) ||
//           c.symbol.toLowerCase().includes(q) ||
//           c.name.toLowerCase().includes(q)
//       );
//       setFilteredCoins(filtered);
//     }
//   }, [search, coins]);

//   // Create chart when coin chart data loads
//   useEffect(() => {
//     if (coinChartData && selectedCoin && modalChartRef.current && window.Chart) {
//       setTimeout(() => {
//         createModalChart(coinChartData);
//       }, 200);
//     }
//   }, [coinChartData, selectedCoin]);

//   // Splash Screen Component
//   if (showSplash) {
//     return (
//       <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-black flex flex-col items-center justify-center z-50 overflow-hidden" style={{ perspective: "1200px" }}>
//         <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
//         <div
//           className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
//           style={{ animationDelay: "1s" }}
//         ></div>

//         <div ref={bitcoinRef} className="relative w-64 h-64 mb-8" style={{ transformStyle: "preserve-3d" }}>
//           <img
//             src="https://s2.coinmarketcap.com/static/img/coins/200x200/10269.png"
//             alt="Dogecoin"
//             className="w-full h-full drop-shadow-2xl rounded-full"
//             style={{ transformStyle: "preserve-3d" }}
//           />
//           <div className="absolute inset-0 rounded-full bg-amber-400/50 blur-3xl -z-10"></div>
//         </div>

//         <h1 className="text-4xl font-bold text-cyan-400 mt-12 text-center relative z-10">Crypto Pulse</h1>
//         <p className="text-slate-300 text-lg text-center mt-4 relative z-10">Initializing Markets...</p>
//       </div>
//     );
//   }

//   // Main Markets Page
//   return (
//     <>
//       <Navbar />

//       <section className="text-center py-10 bg-gradient-to-r from-slate-900 to-slate-900">
//         <h2 className="text-4xl font-bold text-cyan-400 mb-2">Crypto Market Dashboard</h2>
//         <p className="text-slate-400 mb-6">
//           Track the top cryptocurrencies in real-time with charts and live prices.
//         </p>

//         <div className="flex gap-4 justify-center flex-wrap px-6 mb-4">
//           <input
//             type="search"
//             placeholder="Search coin (e.g. bitcoin, ethereum)"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className="px-4 py-2 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
//           />
//           <select
//             value={perPage}
//             onChange={(e) => setPerPage(parseInt(e.target.value))}
//             className="px-4 py-2 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 focus:outline-none focus:border-cyan-400"
//           >
//             <option value="10">Top 10</option>
//             <option value="20">Top 20</option>
//             <option value="50">Top 50</option>
//           </select>
//           <button
//             onClick={loadAndRender}
//             className="px-6 py-2 bg-transparent border-2 border-cyan-400 text-cyan-400 rounded-lg font-semibold hover:bg-cyan-400 hover:text-slate-900 transition"
//           >
//             Refresh
//           </button>
//         </div>
//       </section>

//       <section className="max-w-7xl mx-auto px-6 py-8">
//         {loading ? (
//           <div className="text-center text-slate-400 py-12">
//             <div className="inline-block">
//               <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
//               <p className="mt-4">Loading market data...</p>
//             </div>
//           </div>
//         ) : error ? (
//           <div className="text-center text-red-400 py-12">{error}</div>
//         ) : filteredCoins.length === 0 ? (
//           <div className="text-center text-slate-400 py-12">No coins found.</div>
//         ) : (
//           <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
//             {filteredCoins.map((coin) => {
//               const change = coin.price_change_percentage_24h || 0;
//               const isPositive = change >= 0;
//               return (
//                 <div
//                   key={coin.id}
//                   onClick={() => handleCoinClick(coin)}
//                   className="bg-slate-800 rounded-xl p-6 hover:-translate-y-1 hover:shadow-cyan-500/20 shadow-lg transition cursor-pointer"
//                 >
//                   <div className="flex items-center gap-4 mb-4">
//                     {coin.image && (
//                       <img
//                         src={coin.image}
//                         alt={coin.name}
//                         width="40"
//                         height="40"
//                         className="rounded-full"
//                       />
//                     )}
//                     <div>
//                       <h3 className="text-cyan-400 font-bold">{coin.name}</h3>
//                       <span className="text-slate-400 text-sm">{coin.symbol.toUpperCase()}</span>
//                     </div>
//                   </div>

//                   <div className="text-xl font-bold text-white mb-2">
//                     ${coin.current_price.toLocaleString(undefined, {
//                       minimumFractionDigits: 2,
//                       maximumFractionDigits: 2,
//                     })}
//                   </div>

//                   <div className={`font-semibold mb-3 ${isPositive ? "text-green-400" : "text-red-400"}`}>
//                     {isPositive ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
//                   </div>

//                   <div className="text-slate-400 text-sm">
//                     Market Cap: ${formatNumber(coin.market_cap || 0)}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </section>

//       <section className="max-w-6xl mx-auto px-6 py-12">
//         <h3 className="text-2xl font-bold text-cyan-400 mb-6 text-center">
//           Bitcoin (BTC) Price — Last 7 Days
//         </h3>
//         <div className="bg-slate-800 rounded-xl p-6">
//           <canvas ref={chartRef} height="300"></canvas>
//         </div>
//       </section>

//       <footer className="bg-slate-800 text-center text-slate-400 py-4 border-t border-slate-700 mt-8">
//         © 2025 Crypto Pulse. All Rights Reserved.
//       </footer>

//       {/* Modal */}
//       {selectedCoin && (
//         <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
//           <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-700 my-8">
//             {/* Modal Header */}
//             <div className="flex justify-between items-center p-6 border-b border-slate-700">
//               <div className="flex items-center gap-4">
//                 <img
//                   src={selectedCoin.image}
//                   alt={selectedCoin.name}
//                   width="50"
//                   height="50"
//                   className="rounded-full"
//                 />
//                 <div>
//                   <h2 className="text-2xl font-bold text-cyan-400">{selectedCoin.name}</h2>
//                   <p className="text-slate-400">{selectedCoin.symbol.toUpperCase()}</p>
//                 </div>
//               </div>
//               <button
//                 onClick={closeModal}
//                 className="text-3xl text-slate-400 hover:text-cyan-400 transition font-bold"
//               >
//                 ✕
//               </button>
//             </div>

//             {/* Modal Content */}
//             <div className="p-6">
//               {/* Price Info */}
//               <div className="grid grid-cols-3 gap-4 mb-6">
//                 <div className="bg-slate-700/50 rounded-lg p-4 text-center">
//                   <p className="text-slate-400 text-sm mb-1">Current Price</p>
//                   <p className="text-2xl font-bold text-cyan-400">
//                     ${selectedCoin.current_price.toLocaleString(undefined, {
//                       minimumFractionDigits: 2,
//                       maximumFractionDigits: 2,
//                     })}
//                   </p>
//                 </div>
//                 <div className="bg-slate-700/50 rounded-lg p-4 text-center">
//                   <p className="text-slate-400 text-sm mb-1">24h Change</p>
//                   <p
//                     className={`text-2xl font-bold ${
//                       (selectedCoin.price_change_percentage_24h || 0) >= 0
//                         ? "text-green-400"
//                         : "text-red-400"
//                     }`}
//                   >
//                     {(selectedCoin.price_change_percentage_24h || 0) >= 0 ? "▲" : "▼"}{" "}
//                     {Math.abs(selectedCoin.price_change_percentage_24h || 0).toFixed(2)}%
//                   </p>
//                 </div>
//                 <div className="bg-slate-700/50 rounded-lg p-4 text-center">
//                   <p className="text-slate-400 text-sm mb-1">Market Cap</p>
//                   <p className="text-2xl font-bold text-cyan-400">
//                     ${formatNumber(selectedCoin.market_cap || 0)}
//                   </p>
//                 </div>
//               </div>

//               {/* Price Stats */}
//               {coinChartData && getChartStats() && (
//                 <div className="grid grid-cols-3 gap-4 mb-6">
//                   <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-center">
//                     <p className="text-slate-400 text-sm mb-1">All Time Low</p>
//                     <p className="text-xl font-bold text-red-400">
//                       ${getChartStats().min.toLocaleString(undefined, {
//                         minimumFractionDigits: 2,
//                         maximumFractionDigits: 2,
//                       })}
//                     </p>
//                   </div>
//                   <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 text-center">
//                     <p className="text-slate-400 text-sm mb-1">All Time High</p>
//                     <p className="text-xl font-bold text-green-400">
//                       ${getChartStats().max.toLocaleString(undefined, {
//                         minimumFractionDigits: 2,
//                         maximumFractionDigits: 2,
//                       })}
//                     </p>
//                   </div>
//                   <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4 text-center">
//                     <p className="text-slate-400 text-sm mb-1">ATH to Current</p>
//                     <p className="text-xl font-bold text-blue-400">
//                       {((getChartStats().current / getChartStats().max) * 100).toFixed(2)}%
//                     </p>
//                   </div>
//                 </div>
//               )}

//               {/* Chart */}
//               {chartLoading ? (
//                 <div className="flex justify-center items-center py-12">
//                   <div className="text-center">
//                     <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
//                     <p className="text-slate-400">Loading chart data...</p>
//                   </div>
//                 </div>
//               ) : coinChartData ? (
//                 <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-700" style={{ minHeight: "350px" }}>
//                   <canvas ref={modalChartRef} height="280"></canvas>
//                 </div>
//               ) : (
//                 <div className="text-center text-slate-400 py-12">
//                   <p>No chart data available</p>
//                 </div>
//               )}

//               {/* Close Button */}
//               <button
//                 onClick={closeModal}
//                 className="w-full mt-6 px-6 py-3 bg-cyan-500 text-white rounded-lg font-bold hover:bg-cyan-600 transition"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/navbar";
import gsap from "gsap";
import Chart from "chart.js/auto"; // <-- IMPORTANT: import Chart.js from first code
import { isLoggedIn, addToWatchlist } from "../utils/auth";
import { useLivePrices } from "../hooks/useLivePrices";

export default function Markets() {
  const navigate = useNavigate();
  const [coins, setCoins] = useState([]);
  const [filteredCoins, setFilteredCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSplash, setShowSplash] = useState(true);
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [coinChartData, setCoinChartData] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const bitcoinRef = useRef(null);
  const modalChartRef = useRef(null);
  const modalChartInstance = useRef(null);
  const loggedIn = isLoggedIn();
  const [watchlistToast, setWatchlistToast] = useState(null);
  const [addingCoinId, setAddingCoinId] = useState(null);

  // ── Real-time prices from Binance via SSE ──────────────────────────────
  const livePrices = useLivePrices();

  // Merge live Binance prices into the coin list whenever livePrices updates
  useEffect(() => {
    if (Object.keys(livePrices).length === 0) return;
    setCoins((prev) => {
      if (prev.length === 0) return prev;
      return prev.map((coin) => {
        const live = livePrices[coin.id];
        if (!live) return coin;
        return {
          ...coin,
          current_price: live.current_price ?? coin.current_price,
          price_change_percentage_24h: live.price_change_percentage_24h ?? coin.price_change_percentage_24h,
          high_24h: live.high_24h ?? coin.high_24h,
          low_24h: live.low_24h ?? coin.low_24h,
          total_volume: live.total_volume ?? coin.total_volume,
        };
      });
    });
    setFilteredCoins((prev) => {
      if (prev.length === 0) return prev;
      return prev.map((coin) => {
        const live = livePrices[coin.id];
        if (!live) return coin;
        return {
          ...coin,
          current_price: live.current_price ?? coin.current_price,
          price_change_percentage_24h: live.price_change_percentage_24h ?? coin.price_change_percentage_24h,
          high_24h: live.high_24h ?? coin.high_24h,
          low_24h: live.low_24h ?? coin.low_24h,
          total_volume: live.total_volume ?? coin.total_volume,
        };
      });
    });
  }, [livePrices]);

  // Format large numbers
  const formatNumber = (n) => {
    if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(2) + "K";
    return n.toFixed(2);
  };

  // Show watchlist toast
  const showWatchlistToast = (message, type = "success") => {
    setWatchlistToast({ message, type });
    setTimeout(() => setWatchlistToast(null), 3000);
  };

  // Add coin to watchlist
  const handleAddToWatchlist = async (e, coin) => {
    e.stopPropagation(); // don't open modal
    if (!loggedIn) {
      showWatchlistToast("Please log in to use the watchlist.", "error");
      return;
    }
    try {
      setAddingCoinId(coin.id);
      await addToWatchlist(coin.id, coin.name, coin.symbol, coin.image);
      showWatchlistToast(`${coin.name} added to watchlist! ⭐`);
    } catch (err) {
      const msg = err.message || "Failed to add coin.";
      showWatchlistToast(msg, "error");
      // Session expired — redirect to login after showing toast
      if (msg.includes("Session expired") || msg.includes("log in again")) {
        setTimeout(() => navigate("/login"), 1800);
      }
    } finally {
      setAddingCoinId(null);
    }
  };

  // Fetch crypto markets data
  const fetchMarkets = async (per_page = 20) => {
    try {
      const url = `/api/markets?vs_currency=usd&order=market_cap_desc&per_page=${per_page}&page=1`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("API error " + res.status);
      return await res.json();
    } catch (err) {
      console.error("Fetch error:", err);
      throw err;
    }
  };

  // Fetch individual coin chart data
  const fetchCoinChartData = async (coinId) => {
    try {
      setChartLoading(true);
      const chartUrl = `/api/markets/${coinId}/chart?vs_currency=usd&days=365`;
      const res = await fetch(chartUrl);
      if (!res.ok) throw new Error("Chart data unavailable");
      const data = await res.json();
      return data;
    } catch (err) {
      console.log("Chart fetch failed:", err);
      throw err;
    } finally {
      setChartLoading(false);
    }
  };

  // Create modal chart using imported Chart (from first code)
  const createModalChart = (chartData) => {
    if (!chartData || !chartData.prices || !modalChartRef.current) {
      return;
    }

    try {
      if (modalChartInstance.current) {
        modalChartInstance.current.destroy();
        modalChartInstance.current = null;
      }

      const prices = chartData.prices;
      const labels = prices.map((p) => {
        const date = new Date(p[0]);
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      });
      const values = prices.map((p) => p[1]);

      const ctx = modalChartRef.current.getContext("2d");

      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, "rgba(6, 182, 212, 0.5)");
      gradient.addColorStop(1, "rgba(6, 182, 212, 0)");

      modalChartInstance.current = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: `${selectedCoin?.name} Price (USD)`,
              data: values,
              borderColor: "#06b6d4",
              backgroundColor: gradient,
              borderWidth: 2,
              tension: 0.3,
              fill: true,
              pointRadius: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: "#e0e0e0" } },
            tooltip: {
              backgroundColor: "rgba(15,23,42,0.95)",
              titleColor: "#06b6d4",
              bodyColor: "#fff",
            },
          },
          scales: {
            x: { ticks: { color: "#e0e0e0" }, grid: { display: false } },
            y: { ticks: { color: "#e0e0e0" }, grid: { color: "rgba(148,163,184,0.08)" } },
          },
        },
      });
    } catch (err) {
      console.error("createModalChart error:", err);
    }
  };

  // Handle coin card click
  const handleCoinClick = async (coin) => {
    setSelectedCoin(coin);
    setCoinChartData(null);
    try {
      const data = await fetchCoinChartData(coin.id);
      setCoinChartData(data);
    } catch (err) {
      console.error("Failed to fetch coin chart:", err);
    }
  };

  // Close modal
  const closeModal = () => {
    setSelectedCoin(null);
    setCoinChartData(null);
    if (modalChartInstance.current) {
      modalChartInstance.current.destroy();
      modalChartInstance.current = null;
    }
  };

  // Calculate min, max, current
  const getChartStats = () => {
    if (!coinChartData || !coinChartData.prices) return null;
    const prices = coinChartData.prices.map((p) => p[1]);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const current = selectedCoin?.current_price || 0;
    return { min, max, current };
  };

  // Create Bitcoin chart (from first code)
  const createBitcoinChart = async (marketData) => {
    try {
      const btcData = marketData.find((c) => c.id === "bitcoin");
      if (!btcData || !chartRef.current) return;

      const chartUrl = `/api/markets/bitcoin/chart?vs_currency=usd&days=7`;
      const res = await fetch(chartUrl);
      if (!res.ok) throw new Error("Chart data unavailable");
      const chartData = await res.json();
      const prices = chartData.prices;
      const labels = prices.map((p) =>
        new Date(p[0]).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      );
      const values = prices.map((p) => p[1]);

      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }

      const ctx = chartRef.current.getContext("2d");
      chartInstance.current = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Bitcoin Price (USD)",
              data: values,
              borderColor: "#4fc3f7",
              backgroundColor: "rgba(79,195,247,0.08)",
              tension: 0.3,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: "#e0e0e0" } } },
          scales: {
            x: { ticks: { color: "#e0e0e0" }, grid: { display: false } },
            y: { ticks: { color: "#e0e0e0" }, grid: { color: "rgba(255,255,255,0.06)" } },
          },
        },
      });
    } catch (err) {
      console.error("createBitcoinChart failed:", err);
    }
  };

  // Load markets data
  const loadAndRender = async () => {
    try {
      const data = await fetchMarkets(perPage);
      setCoins(data);
      setFilteredCoins(data);
      await createBitcoinChart(data);
      setError(null);
    } catch (err) {
      setError("Failed to load data. Please try again later.");
      console.error("Load error:", err);
    } finally {
      setLoading(false);
    }
  };

  // GSAP Animation
  useEffect(() => {
    if (showSplash && bitcoinRef.current) {
      gsap.set(bitcoinRef.current.parentElement, {
        perspective: 1200,
      });

      gsap.set(bitcoinRef.current, {
        y: 300,
        scale: 0.3,
        rotationY: 0,
        opacity: 0,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          setShowSplash(false);
        },
      });

      tl.to(
        bitcoinRef.current,
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
        },
        0
      )
        .to(
          bitcoinRef.current,
          {
            rotationY: 360,
            duration: 1,
            ease: "power1.inOut",
          },
          0.8
        )
        .to(
          bitcoinRef.current,
          {
            opacity: 0,
            duration: 0.4,
            ease: "power2.in",
          },
          2.6
        );
    }
  }, [showSplash]);

  // Initial load only — live updates handled by Binance SSE (useLivePrices hook)
  useEffect(() => {
    loadAndRender();
    // Still refresh metadata (images, market cap) every 2 minutes
    const interval = setInterval(loadAndRender, 120000);
    return () => {
      clearInterval(interval);
    };
  }, [perPage]);

  // Handle search
  useEffect(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      setFilteredCoins(coins);
    } else {
      const filtered = coins.filter(
        (c) =>
          c.id.includes(q) ||
          c.symbol.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q)
      );
      setFilteredCoins(filtered);
    }
  }, [search, coins]);

  // Create chart when coin chart data loads (from first code)
  useEffect(() => {
    if (coinChartData && selectedCoin && modalChartRef.current) {
      setTimeout(() => createModalChart(coinChartData), 150);
    }
  }, [coinChartData, selectedCoin]);

  // Splash Screen Component
  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-black flex flex-col items-center justify-center z-50 overflow-hidden" style={{ perspective: "1200px" }}>
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>

        <div ref={bitcoinRef} className="relative w-64 h-64 mb-8" style={{ transformStyle: "preserve-3d" }}>
          <img
            src="https://s2.coinmarketcap.com/static/img/coins/200x200/10269.png"
            alt="Dogecoin"
            className="w-full h-full drop-shadow-2xl rounded-full"
            style={{ transformStyle: "preserve-3d" }}
          />
          <div className="absolute inset-0 rounded-full bg-amber-400/50 blur-3xl -z-10"></div>
        </div>

        <h1 className="text-4xl font-bold text-cyan-400 mt-12 text-center relative z-10">Crypto Pulse</h1>
        <p className="text-slate-300 text-lg text-center mt-4 relative z-10">Initializing Markets...</p>
      </div>
    );
  }

  // Main Markets Page
  return (
    <>
      <Navbar />

      {/* Watchlist Toast */}
      {watchlistToast && (
        <div
          className={`fixed top-20 right-6 z-50 px-6 py-3 rounded-lg shadow-lg font-semibold text-sm transition-all duration-300 ${
            watchlistToast.type === "error"
              ? "bg-red-500/90 text-white border border-red-400"
              : "bg-green-500/90 text-white border border-green-400"
          }`}
        >
          {watchlistToast.message}
        </div>
      )}

      <section className="text-center py-10 bg-gradient-to-r from-slate-900 to-slate-900">
        <h2 className="text-4xl font-bold text-cyan-400 mb-2">Crypto Market Dashboard</h2>
        <p className="text-slate-400 mb-6">
          Track the top cryptocurrencies in real-time with charts and live prices.
        </p>

        <div className="flex gap-4 justify-center flex-wrap px-6 mb-4">
          <input
            type="search"
            placeholder="Search coin (e.g. bitcoin, ethereum)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <select
            value={perPage}
            onChange={(e) => setPerPage(parseInt(e.target.value))}
            className="px-4 py-2 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="10">Top 10</option>
            <option value="20">Top 20</option>
            <option value="50">Top 50</option>
          </select>
          <button
            onClick={loadAndRender}
            className="px-6 py-2 bg-transparent border-2 border-cyan-400 text-cyan-400 rounded-lg font-semibold hover:bg-cyan-400 hover:text-slate-900 transition"
          >
            Refresh
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center text-slate-400 py-12">
            <div className="inline-block">
              <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4">Loading market data...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center text-red-400 py-12">{error}</div>
        ) : filteredCoins.length === 0 ? (
          <div className="text-center text-slate-400 py-12">No coins found.</div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredCoins.map((coin) => {
              const change = coin.price_change_percentage_24h || 0;
              const isPositive = change >= 0;
              return (
                <div
                  key={coin.id}
                  onClick={() => handleCoinClick(coin)}
                  className="bg-slate-800 rounded-xl p-6 hover:-translate-y-1 hover:shadow-cyan-500/20 shadow-lg transition cursor-pointer relative"
                >
                  <div className="flex items-center gap-4 mb-4">
                    {coin.image && (
                      <img
                        src={coin.image}
                        alt={coin.name}
                        width="40"
                        height="40"
                        className="rounded-full"
                      />
                    )}
                    <div>
                      <h3 className="text-cyan-400 font-bold">{coin.name}</h3>
                      <span className="text-slate-400 text-sm">{coin.symbol.toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="text-xl font-bold text-white mb-2">
                    ${coin.current_price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>

                  <div className={`font-semibold mb-3 ${isPositive ? "text-green-400" : "text-red-400"}`}>
                    {isPositive ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
                  </div>

                  <div className="text-slate-400 text-sm mb-3">
                    Market Cap: ${formatNumber(coin.market_cap || 0)}
                  </div>

                  {/* Watchlist button */}
                  <button
                    onClick={(e) => handleAddToWatchlist(e, coin)}
                    disabled={addingCoinId === coin.id}
                    title={loggedIn ? "Add to Watchlist" : "Login to add to Watchlist"}
                    className="w-full mt-1 py-1.5 text-xs font-semibold border border-cyan-500/40 text-cyan-400 rounded-lg hover:bg-cyan-500/15 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                  >
                    {addingCoinId === coin.id ? (
                      <span className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin inline-block" />
                    ) : (
                      "⭐ Watchlist"
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      
      <footer className="bg-slate-800 text-center text-slate-400 py-4 border-t border-slate-700 mt-8">
        ©️ 2025 Crypto Pulse. All Rights Reserved.
      </footer>

      {/* Modal */}
      {selectedCoin && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-700 my-8">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-700">
              <div className="flex items-center gap-4">
                <img
                  src={selectedCoin.image}
                  alt={selectedCoin.name}
                  width="50"
                  height="50"
                  className="rounded-full"
                />
                <div>
                  <h2 className="text-2xl font-bold text-cyan-400">{selectedCoin.name}</h2>
                  <p className="text-slate-400">{selectedCoin.symbol.toUpperCase()}</p>
                </div>
              </div>
              <button
                onClick={closeModal}
                className="text-3xl text-slate-400 hover:text-cyan-400 transition font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {/* Price Info */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                  <p className="text-slate-400 text-sm mb-1">Current Price</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    ${selectedCoin.current_price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                  <p className="text-slate-400 text-sm mb-1">24h Change</p>
                  <p
                    className={`text-2xl font-bold ${
                      (selectedCoin.price_change_percentage_24h || 0) >= 0
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {(selectedCoin.price_change_percentage_24h || 0) >= 0 ? "▲" : "▼"}{" "}
                    {Math.abs(selectedCoin.price_change_percentage_24h || 0).toFixed(2)}%
                  </p>
                </div>
                <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                  <p className="text-slate-400 text-sm mb-1">Market Cap</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    ${formatNumber(selectedCoin.market_cap || 0)}
                  </p>
                </div>
              </div>

              {/* Price Stats */}
              {coinChartData && getChartStats() && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-center">
                    <p className="text-slate-400 text-sm mb-1">All Time Low</p>
                    <p className="text-xl font-bold text-red-400">
                      ${getChartStats().min.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                  <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 text-center">
                    <p className="text-slate-400 text-sm mb-1">All Time High</p>
                    <p className="text-xl font-bold text-green-400">
                      ${getChartStats().max.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                  <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4 text-center">
                    <p className="text-slate-400 text-sm mb-1">ATH to Current</p>
                    <p className="text-xl font-bold text-blue-400">
                      {((getChartStats().current / getChartStats().max) * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              )}

              {/* Chart */}
              {chartLoading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-center">
                    <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-slate-400">Loading chart data...</p>
                  </div>
                </div>
              ) : coinChartData ? (
                <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-700" style={{ minHeight: "350px" }}>
                  <div style={{ height: 300 }}><canvas ref={modalChartRef}></canvas></div>
                </div>
              ) : (
                <div className="text-center text-slate-400 py-12">
                  <p>No chart data available</p>
                </div>
              )}

              {/* Modal action buttons */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={(e) => { handleAddToWatchlist(e, selectedCoin); }}
                  disabled={addingCoinId === selectedCoin.id}
                  className="flex-1 px-6 py-3 border-2 border-cyan-400 text-cyan-400 rounded-lg font-bold hover:bg-cyan-400/10 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {addingCoinId === selectedCoin.id ? "Adding…" : "⭐ Add to Watchlist"}
                </button>
                <button
                  onClick={closeModal}
                  className="flex-1 px-6 py-3 bg-cyan-500 text-white rounded-lg font-bold hover:bg-cyan-600 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}