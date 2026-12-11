import express from "express";
import { getDB, saveDB } from "../database.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Helper: map sql.js result rows to objects
function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const { columns, values } = result[0];
  return values.map((row) => {
    const obj = {};
    columns.forEach((col, i) => (obj[col] = row[i]));
    return obj;
  });
}

// ─── GET /api/watchlist ──────────────────────────────────────────────────
// Returns all watchlist entries for the authenticated user
router.get("/", authenticateToken, (req, res) => {
  try {
    const db = getDB();
    const result = db.exec(
      "SELECT id, coin_id, coin_name, coin_symbol, coin_image, notes, added_at FROM watchlist WHERE user_id = ? ORDER BY added_at DESC",
      [req.user.id]
    );
    const items = rowsToObjects(result);
    res.json({ watchlist: items });
  } catch (err) {
    console.error("Watchlist GET error:", err);
    res.status(500).json({ error: "Failed to fetch watchlist." });
  }
});

// ─── POST /api/watchlist ─────────────────────────────────────────────────
// Add a coin to the watchlist
router.post("/", authenticateToken, (req, res) => {
  try {
    const { coin_id, coin_name, coin_symbol, coin_image, notes } = req.body;

    // Validation
    if (!coin_id || !coin_name || !coin_symbol) {
      return res.status(400).json({ error: "coin_id, coin_name, and coin_symbol are required." });
    }
    if (typeof coin_id !== "string" || coin_id.trim().length === 0) {
      return res.status(400).json({ error: "Invalid coin_id." });
    }
    if (notes && notes.length > 500) {
      return res.status(400).json({ error: "Notes must be 500 characters or fewer." });
    }

    const db = getDB();

    // Check for duplicate
    const existing = db.exec(
      "SELECT id FROM watchlist WHERE user_id = ? AND coin_id = ?",
      [req.user.id, coin_id.trim()]
    );
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: `${coin_name} is already in your watchlist.` });
    }

    db.run(
      "INSERT INTO watchlist (user_id, coin_id, coin_name, coin_symbol, coin_image, notes) VALUES (?, ?, ?, ?, ?, ?)",
      [
        req.user.id,
        coin_id.trim(),
        coin_name.trim(),
        coin_symbol.trim().toUpperCase(),
        coin_image || null,
        (notes || "").trim(),
      ]
    );
    saveDB();

    const insertedResult = db.exec("SELECT last_insert_rowid() as id");
    const newId = insertedResult[0].values[0][0];

    const itemResult = db.exec(
      "SELECT id, coin_id, coin_name, coin_symbol, coin_image, notes, added_at FROM watchlist WHERE id = ?",
      [newId]
    );
    const item = rowsToObjects(itemResult)[0];

    res.status(201).json({ message: `${coin_name} added to watchlist!`, item });
  } catch (err) {
    console.error("Watchlist POST error:", err);
    res.status(500).json({ error: "Failed to add coin to watchlist." });
  }
});

// ─── PUT /api/watchlist/:id ──────────────────────────────────────────────
// Update notes for a watchlist entry
router.put("/:id", authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const entryId = parseInt(id, 10);
    if (isNaN(entryId)) {
      return res.status(400).json({ error: "Invalid watchlist entry ID." });
    }

    const { notes } = req.body;
    if (notes === undefined || notes === null) {
      return res.status(400).json({ error: "notes field is required." });
    }
    if (notes.length > 500) {
      return res.status(400).json({ error: "Notes must be 500 characters or fewer." });
    }

    const db = getDB();

    // Verify ownership
    const existing = db.exec(
      "SELECT id FROM watchlist WHERE id = ? AND user_id = ?",
      [entryId, req.user.id]
    );
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: "Watchlist entry not found." });
    }

    db.run("UPDATE watchlist SET notes = ? WHERE id = ? AND user_id = ?", [
      notes.trim(),
      entryId,
      req.user.id,
    ]);
    saveDB();

    const updatedResult = db.exec(
      "SELECT id, coin_id, coin_name, coin_symbol, coin_image, notes, added_at FROM watchlist WHERE id = ?",
      [entryId]
    );
    const item = rowsToObjects(updatedResult)[0];

    res.json({ message: "Notes updated!", item });
  } catch (err) {
    console.error("Watchlist PUT error:", err);
    res.status(500).json({ error: "Failed to update watchlist entry." });
  }
});

// ─── DELETE /api/watchlist/:id ───────────────────────────────────────────
// Remove a coin from the watchlist
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const entryId = parseInt(id, 10);
    if (isNaN(entryId)) {
      return res.status(400).json({ error: "Invalid watchlist entry ID." });
    }

    const db = getDB();

    // Verify ownership
    const existing = db.exec(
      "SELECT id, coin_name FROM watchlist WHERE id = ? AND user_id = ?",
      [entryId, req.user.id]
    );
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: "Watchlist entry not found." });
    }
    const coinName = existing[0].values[0][1];

    db.run("DELETE FROM watchlist WHERE id = ? AND user_id = ?", [entryId, req.user.id]);
    saveDB();

    res.json({ message: `${coinName} removed from watchlist.` });
  } catch (err) {
    console.error("Watchlist DELETE error:", err);
    res.status(500).json({ error: "Failed to remove coin from watchlist." });
  }
});

export default router;
