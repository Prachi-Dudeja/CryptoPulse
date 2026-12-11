import React, { useState } from "react";
import Navbar from "../components/navbar";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = () => {
    if (formData.name && formData.email && formData.message) {
      alert("Thanks — message not actually sent (frontend demo).");
      setFormData({ name: "", email: "", message: "" });
    } else {
      alert("Please fill in all fields.");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      handleSubmit();
    }
  };

  return (
    <>
        <Navbar/>

      {/* Hero Section */}
      <section className="text-center py-20 bg-gradient-to-r from-slate-800 to-slate-900">
        <h2 className="text-5xl font-bold text-cyan-400 mb-4">Contact Us</h2>
        <p className="text-slate-400 text-xl max-w-2xl mx-auto">
          We'd love to hear from you! Reach out with feedback or questions.
        </p>
      </section>

      {/* Contact Form Section */}
      <section className="max-w-2xl mx-auto px-6 py-16">
        <div className="flex flex-col gap-4">
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            className="px-4 py-3 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
          />

          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={formData.email}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            className="px-4 py-3 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition"
          />

          <textarea
            name="message"
            placeholder="Your Message"
            rows="5"
            value={formData.message}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            className="px-4 py-3 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition resize-none"
          ></textarea>

          <button
            onClick={handleSubmit}
            className="px-6 py-3 bg-cyan-400 text-slate-900 rounded-lg font-bold text-lg hover:bg-cyan-300 transition transform hover:scale-105 cursor-pointer"
          >
            Send Message
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-center text-slate-400 py-4 border-t border-slate-700">
        © 2025 Crypto Pulse. All Rights Reserved.
      </footer>
    </>
  );
}