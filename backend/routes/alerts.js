// backend/routes/alerts.js
// CRUD for price alerts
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

// GET /api/alerts — get all alerts for user
router.get("/", authenticateToken, (req, res) => {
  try {
    const db = getDB();
    const result = db.exec(
      "SELECT * FROM price_alerts WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json({ alerts: rowsToObjects(result) });
  } catch (err) {
    console.error("Alerts GET error:", err);
    res.status(500).json({ error: "Failed to fetch alerts." });
  }
});

// POST /api/alerts — create a new alert
router.post("/", authenticateToken, (req, res) => {
  try {
    const { coin_id, coin_name, coin_symbol, target_price, direction } = req.body;
    if (!coin_id || !coin_name || !coin_symbol || !target_price || !direction) {
      return res.status(400).json({ error: "All fields are required." });
    }
    if (!["above", "below"].includes(direction)) {
      return res.status(400).json({ error: "Direction must be 'above' or 'below'." });
    }
    if (typeof target_price !== "number" || target_price <= 0) {
      return res.status(400).json({ error: "Target price must be a positive number." });
    }

    const db = getDB();
    db.run(
      "INSERT INTO price_alerts (user_id, coin_id, coin_name, coin_symbol, target_price, direction) VALUES (?, ?, ?, ?, ?, ?)",
      [req.user.id, coin_id.trim(), coin_name.trim(), coin_symbol.trim().toUpperCase(), target_price, direction]
    );
    saveDB();

    const inserted = db.exec("SELECT last_insert_rowid() as id");
    const newId = inserted[0].values[0][0];
    const item = rowsToObjects(db.exec("SELECT * FROM price_alerts WHERE id = ?", [newId]))[0];

    res.status(201).json({ message: "Alert created!", alert: item });
  } catch (err) {
    console.error("Alerts POST error:", err);
    res.status(500).json({ error: "Failed to create alert." });
  }
});

// DELETE /api/alerts/:id — delete an alert
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const entryId = parseInt(req.params.id, 10);
    if (isNaN(entryId)) return res.status(400).json({ error: "Invalid alert ID." });

    const db = getDB();
    const existing = db.exec(
      "SELECT id FROM price_alerts WHERE id = ? AND user_id = ?",
      [entryId, req.user.id]
    );
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: "Alert not found." });
    }

    db.run("DELETE FROM price_alerts WHERE id = ? AND user_id = ?", [entryId, req.user.id]);
    saveDB();
    res.json({ message: "Alert deleted." });
  } catch (err) {
    console.error("Alerts DELETE error:", err);
    res.status(500).json({ error: "Failed to delete alert." });
  }
});

export default router;
