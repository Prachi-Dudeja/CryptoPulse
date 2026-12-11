// import React, { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import Navbar from "../components/navbar"; // <-- adjust path/casing if required

// export default function SignUp() {
//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = (e) => {
//     e?.preventDefault?.();
//     setError("");

//     const tName = name.trim();
//     const tEmail = email.trim();
//     const tPassword = password.trim();

//     if (!tName || !tEmail || !tPassword) {
//       setError("Please fill in all fields");
//       return;
//     }

//     if (tPassword.length < 6) {
//       setError("Password must be at least 6 characters");
//       return;
//     }

//     const userObj = { name: tName, email: tEmail, password: tPassword };

//     try {
//       sessionStorage.setItem("user", JSON.stringify(userObj));
//     } catch (err) {
//       console.error("Failed to save user to sessionStorage:", err);
//       setError("Unable to save account locally");
//       return;
//     }

//     // Optionally show a success toast
//     alert("Sign Up successful! Please login.");
//     navigate("/login");
//   };

//   return (
//     <div className="min-h-screen bg-slate-950">
//       <Navbar />

//       <main className="min-h-[calc(100vh-72px)] flex justify-center items-center px-4 py-8">
//         <form
//           onSubmit={handleSubmit}
//           className="w-full max-w-sm backdrop-blur bg-white/5 border border-cyan-500/20 rounded-2xl shadow-2xl shadow-cyan-500/20 p-10 text-center"
//         >
//           <h2 className="text-cyan-400 mb-6 text-3xl font-bold">Sign Up</h2>

//           <div className="flex flex-col gap-4">
//             <input
//               className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
//               placeholder="Full Name"
//               value={name}
//               onChange={(e) => setName(e.target.value)}
//               autoComplete="name"
//             />

//             <input
//               className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
//               type="email"
//               placeholder="Email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               autoComplete="email"
//             />

//             <input
//               className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
//               type="password"
//               placeholder="Password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               autoComplete="new-password"
//             />

//             {error && <p className="text-red-400 text-sm font-medium">{error}</p>}

//             <button
//               type="submit"
//               className="w-full px-4 py-3 bg-cyan-400 text-slate-900 rounded-lg font-bold text-lg hover:bg-cyan-300 transition transform hover:scale-105 mt-2"
//             >
//               Sign Up
//             </button>
//           </div>

//           <p className="mt-6 text-sm text-slate-400">
//             Already have an account?{" "}
//             <Link className="text-cyan-400 hover:underline" to="/login">
//               Login
//             </Link>
//           </p>
//         </form>
//       </main>
//     </div>
//   );
// }

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { registerUser } from "../utils/auth";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setError("");
    setLoading(true);

    const tName = name.trim();
    const tEmail = email.trim();
    const tPassword = password.trim();
    const tConfirmPassword = confirmPassword.trim();

    // Validation
    if (!tName || !tEmail || !tPassword || !tConfirmPassword) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    if (tName.length < 2) {
      setError("Name must be at least 2 characters");
      setLoading(false);
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(tEmail)) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    if (tPassword.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    if (tPassword !== tConfirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      // Call backend API to register
      await registerUser(tName, tEmail, tPassword);

      // Show success message
      alert("Account created successfully! Please login now.");

      // Clear form
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      // Redirect to login
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Signup error:", err);
      setError(err.message || "Failed to create account. Please try again.");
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
          <h2 className="text-cyan-400 mb-2 text-3xl font-bold">Create Account</h2>
          <p className="text-slate-400 text-sm mb-6">Join Crypto Pulse today</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Full Name */}
            <div>
              <input
                className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
                placeholder="Full Name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                disabled={loading}
              />
            </div>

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
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                disabled={loading}
              />
            </div>

            {/* Confirm Password */}
            <div>
              <input
                className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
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
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          {/* Login Link */}
          <p className="mt-6 text-sm text-slate-400">
            Already have an account?{" "}
            <Link className="text-cyan-400 hover:underline font-semibold" to="/login">
              Login here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}