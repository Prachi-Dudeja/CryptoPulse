// import React, { useState } from "react";

// export default function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");

//   const handleSubmit = () => {
//     setError("");
//     const trimmedEmail = email.trim();
//     const trimmedPassword = password.trim();

//     if (!trimmedEmail || !trimmedPassword) {
//       setError("Please fill in all fields");
//       return;
//     }

//     // Retrieve stored user from sessionStorage (in-memory state)
//     const storedUser = JSON.parse(sessionStorage.getItem("user"));

//     if (!storedUser) {
//       setError("No user found. Please sign up first.");
//       return;
//     }

//     if (trimmedEmail === storedUser.email && trimmedPassword === storedUser.password) {
//       sessionStorage.setItem("loggedIn", "true");
//       alert("Login successful!");
//       window.location.href = "/";
//     } else {
//       setError("Invalid email or password");
//     }
//   };

//   const handleKeyPress = (e) => {
//     if (e.key === "Enter") {
//       handleSubmit();
//     }
//   };

//   const handleSignUpClick = () => {
//     window.location.href = "/signup";
//   };

//   return (
//     <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-slate-950 via-slate-900 to-black">
//       <div className="w-full max-w-sm mx-4">
//         <div className="backdrop-blur bg-white/5 border border-cyan-500/20 rounded-2xl shadow-2xl shadow-cyan-500/20 p-12 text-center">
//           <h2 className="text-cyan-400 mb-8 text-3xl font-bold">Login</h2>

//           <div className="flex flex-col gap-4">
//             <input
//               type="email"
//               placeholder="Email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               onKeyPress={handleKeyPress}
//               className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
//             />

//             <input
//               type="password"
//               placeholder="Password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               onKeyPress={handleKeyPress}
//               className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
//             />

//             {error && (
//               <p className="text-red-400 text-sm font-medium">{error}</p>
//             )}

//             <button
//               onClick={handleSubmit}
//               className="w-full px-4 py-3 bg-cyan-400 text-slate-900 rounded-lg font-bold text-lg hover:bg-cyan-300 transition transform hover:scale-105 cursor-pointer mt-4"
//             >
//               Login
//             </button>
//           </div>

//           <p className="mt-6 text-sm text-slate-400">
//             Don't have an account?{" "}
//             <button
//               onClick={handleSignUpClick}
//               className="text-cyan-400 hover:underline cursor-pointer font-semibold bg-none border-none p-0"
//             >
//               Sign Up
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/navbar";
import { login, loginUser } from "../utils/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setError("");
    setLoading(true);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    // Validation
    if (!trimmedEmail || !trimmedPassword) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      // Call backend API
      const data = await loginUser(trimmedEmail, trimmedPassword);

      // Save user + token locally
      login(data.user, data.token);
      navigate("/profile", { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Background gradient */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <main className="min-h-[calc(100vh-72px)] flex justify-center items-center px-4 py-8">
        <div className="w-full max-w-sm backdrop-blur bg-white/5 border border-cyan-500/20 rounded-2xl shadow-2xl shadow-cyan-500/20 p-10 text-center">
          <h2 className="text-cyan-400 mb-2 text-3xl font-bold">Welcome Back</h2>
          <p className="text-slate-400 text-sm mb-6">Login to your Crypto Pulse account</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email */}
            <div>
              <input
                className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div>
              <input
                className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                <p className="text-red-400 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 bg-cyan-400 text-slate-900 rounded-lg font-bold text-lg hover:bg-cyan-300 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* Signup Link */}
          <p className="mt-6 text-sm text-slate-400">
            Don't have an account?{" "}
            <Link className="text-cyan-400 hover:underline font-semibold" to="/signup">
              Sign up here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}