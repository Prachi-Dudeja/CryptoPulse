import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDB, saveDB } from "../database.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "crypto_pulse_super_secret_key_change_in_production";
const SALT_ROUNDS = 10;

// ─── POST /api/auth/register ────────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }
    if (name.trim().length < 2) {
      return res.status(400).json({ error: "Name must be at least 2 characters." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const db = getDB();

    // Check if user already exists
    const existing = db.exec("SELECT id FROM users WHERE email = ?", [email.trim().toLowerCase()]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    // Hash password and insert
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    db.run("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [
      name.trim(),
      email.trim().toLowerCase(),
      hashedPassword,
    ]);
    saveDB();

    // Get inserted user id
    const result = db.exec("SELECT last_insert_rowid() as id");
    const userId = result[0].values[0][0];

    // Generate token
    const token = jwt.sign(
      { id: userId, email: email.trim().toLowerCase() },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: {
        id: userId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
      },
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ error: "Server error. Please try again." });
  }
});

// ─── POST /api/auth/login ───────────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const db = getDB();

    // Find user
    const result = db.exec(
      "SELECT id, name, email, password, created_at FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const row = result[0].values[0];
    const cols = result[0].columns;
    const user = {};
    cols.forEach((col, i) => (user[col] = row[i]));

    // Compare passwords
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error. Please try again." });
  }
});

// ─── GET /api/auth/profile ──────────────────────────────────────────────
router.get("/profile", authenticateToken, (req, res) => {
  try {
    const db = getDB();
    const result = db.exec(
      "SELECT id, name, email, created_at FROM users WHERE id = ?",
      [req.user.id]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    const row = result[0].values[0];
    const cols = result[0].columns;
    const user = {};
    cols.forEach((col, i) => (user[col] = row[i]));

    res.json({ user });
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ error: "Server error." });
  }
});

// ─── PUT /api/auth/profile ──────────────────────────────────────────────
router.put("/profile", authenticateToken, (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required." });
    }

    const db = getDB();

    // Check if email is already taken by another user
    const existing = db.exec(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [email.trim().toLowerCase(), req.user.id]
    );
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: "Email is already in use." });
    }

    db.run("UPDATE users SET name = ?, email = ? WHERE id = ?", [
      name.trim(),
      email.trim().toLowerCase(),
      req.user.id,
    ]);
    saveDB();

    const result = db.exec(
      "SELECT id, name, email, created_at FROM users WHERE id = ?",
      [req.user.id]
    );


    const row = result[0].values[0];
    const cols = result[0].columns;
    const updatedUser = {};
    cols.forEach((col, i) => (updatedUser[col] = row[i]));

    res.json({ message: "Profile updated!", user: updatedUser });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
