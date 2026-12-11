import express from "express";
import { getDB, saveDB } from "../database.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const { columns, values } = result[0];
  return values.map((row) => {
    const obj = {};
    columns.forEach((col, i) => (obj[col] = row[i]));
    return obj;
  });
}

// ─── GET /api/p2p  ── list all open ads (public) ──────────────────────────
router.get("/", (req, res) => {
  try {
    const { type, coin } = req.query;
    const db = getDB();
    let query = "SELECT p.*, u.name as poster_name FROM p2p_ads p JOIN users u ON p.user_id = u.id WHERE p.status = 'open'";
    const params = [];
    if (type && (type === "buy" || type === "sell")) { query += " AND p.type = ?"; params.push(type); }
    if (coin && coin.trim()) { query += " AND LOWER(p.coin_symbol) = LOWER(?)"; params.push(coin.trim()); }
    query += " ORDER BY p.created_at DESC";
    const result = db.exec(query, params);
    res.json({ ads: rowsToObjects(result) });
  } catch (err) {
    console.error("P2P GET error:", err);
    res.status(500).json({ error: "Failed to fetch P2P ads." });
  }
});

// ─── GET /api/p2p/my  ── list current user's ads ─────────────────────────
router.get("/my", authenticateToken, (req, res) => {
  try {
    const db = getDB();
    const result = db.exec(
      "SELECT * FROM p2p_ads WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json({ ads: rowsToObjects(result) });
  } catch (err) {
    console.error("P2P GET /my error:", err);
    res.status(500).json({ error: "Failed to fetch your ads." });
  }
});

// ─── POST /api/p2p  ── create a new ad ───────────────────────────────────
router.post("/", authenticateToken, (req, res) => {
  try {
    const { type, coin_name, coin_symbol, amount, price_per_unit, currency, min_order, max_order, payment_method, notes } = req.body;

    if (!type || !["buy", "sell"].includes(type)) return res.status(400).json({ error: "type must be 'buy' or 'sell'." });
    if (!coin_symbol || !coin_name) return res.status(400).json({ error: "coin_name and coin_symbol are required." });
    if (!amount || isNaN(amount) || Number(amount) <= 0) return res.status(400).json({ error: "amount must be a positive number." });
    if (!price_per_unit || isNaN(price_per_unit) || Number(price_per_unit) <= 0) return res.status(400).json({ error: "price_per_unit must be a positive number." });
    if (!payment_method || payment_method.trim().length < 2) return res.status(400).json({ error: "payment_method is required." });
    if (min_order && max_order && Number(min_order) > Number(max_order)) return res.status(400).json({ error: "min_order cannot exceed max_order." });
    if (notes && notes.length > 500) return res.status(400).json({ error: "Notes max 500 characters." });

    const db = getDB();
    db.run(
      `INSERT INTO p2p_ads (user_id, type, coin_name, coin_symbol, amount, price_per_unit, currency, min_order, max_order, payment_method, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
      [
        req.user.id,
        type,
        coin_name.trim(),
        coin_symbol.trim().toUpperCase(),
        Number(amount),
        Number(price_per_unit),
        (currency || "USD").toUpperCase(),
        min_order ? Number(min_order) : null,
        max_order ? Number(max_order) : null,
        payment_method.trim(),
        (notes || "").trim(),
      ]
    );
    saveDB();

    const inserted = db.exec("SELECT last_insert_rowid() as id");
    const newId = inserted[0].values[0][0];
    const adResult = db.exec("SELECT * FROM p2p_ads WHERE id = ?", [newId]);
    const ad = rowsToObjects(adResult)[0];

    res.status(201).json({ message: "Ad posted successfully!", ad });
  } catch (err) {
    console.error("P2P POST error:", err);
    res.status(500).json({ error: "Failed to post ad." });
  }
});

// ─── PUT /api/p2p/:id  ── update your own ad ─────────────────────────────
router.put("/:id", authenticateToken, (req, res) => {
  try {
    const entryId = parseInt(req.params.id, 10);
    if (isNaN(entryId)) return res.status(400).json({ error: "Invalid ad ID." });

    const { price_per_unit, amount, min_order, max_order, payment_method, notes, status } = req.body;
    const db = getDB();

    const existing = db.exec("SELECT id, status FROM p2p_ads WHERE id = ? AND user_id = ?", [entryId, req.user.id]);
    if (!existing.length || !existing[0].values.length) return res.status(404).json({ error: "Ad not found." });

    const fields = [];
    const params = [];

    if (price_per_unit !== undefined) { if (isNaN(price_per_unit) || Number(price_per_unit) <= 0) return res.status(400).json({ error: "Invalid price." }); fields.push("price_per_unit = ?"); params.push(Number(price_per_unit)); }
    if (amount !== undefined) { if (isNaN(amount) || Number(amount) <= 0) return res.status(400).json({ error: "Invalid amount." }); fields.push("amount = ?"); params.push(Number(amount)); }
    if (min_order !== undefined) { fields.push("min_order = ?"); params.push(min_order ? Number(min_order) : null); }
    if (max_order !== undefined) { fields.push("max_order = ?"); params.push(max_order ? Number(max_order) : null); }
    if (payment_method !== undefined) { fields.push("payment_method = ?"); params.push(payment_method.trim()); }
    if (notes !== undefined) { if (notes.length > 500) return res.status(400).json({ error: "Notes max 500 characters." }); fields.push("notes = ?"); params.push(notes.trim()); }
    if (status !== undefined) { if (!["open", "closed"].includes(status)) return res.status(400).json({ error: "status must be open or closed." }); fields.push("status = ?"); params.push(status); }

    if (!fields.length) return res.status(400).json({ error: "No fields to update." });

    params.push(entryId, req.user.id);
    db.run(`UPDATE p2p_ads SET ${fields.join(", ")} WHERE id = ? AND user_id = ?`, params);
    saveDB();

    const updated = db.exec("SELECT * FROM p2p_ads WHERE id = ?", [entryId]);
    const ad = rowsToObjects(updated)[0];
    res.json({ message: "Ad updated!", ad });
  } catch (err) {
    console.error("P2P PUT error:", err);
    res.status(500).json({ error: "Failed to update ad." });
  }
});

// ─── DELETE /api/p2p/:id  ── delete your own ad ──────────────────────────
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const entryId = parseInt(req.params.id, 10);
    if (isNaN(entryId)) return res.status(400).json({ error: "Invalid ad ID." });

    const db = getDB();
    const existing = db.exec("SELECT id FROM p2p_ads WHERE id = ? AND user_id = ?", [entryId, req.user.id]);
    if (!existing.length || !existing[0].values.length) return res.status(404).json({ error: "Ad not found." });

    db.run("DELETE FROM p2p_ads WHERE id = ? AND user_id = ?", [entryId, req.user.id]);
    saveDB();
    res.json({ message: "Ad deleted." });
  } catch (err) {
    console.error("P2P DELETE error:", err);
    res.status(500).json({ error: "Failed to delete ad." });
  }
});

export default router;
