// backend/routes/portfolio.js
// CRUD for portfolio holdings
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

// GET /api/portfolio — get all portfolio entries for user
router.get("/", authenticateToken, (req, res) => {
  try {
    const db = getDB();
    const result = db.exec(
      "SELECT * FROM portfolio WHERE user_id = ? ORDER BY added_at DESC",
      [req.user.id]
    );
    res.json({ portfolio: rowsToObjects(result) });
  } catch (err) {
    console.error("Portfolio GET error:", err);
    res.status(500).json({ error: "Failed to fetch portfolio." });
  }
});

// POST /api/portfolio — add a holding
router.post("/", authenticateToken, (req, res) => {
  try {
    const { coin_id, coin_name, coin_symbol, coin_image, quantity, buy_price, notes } = req.body;
    if (!coin_id || !coin_name || !coin_symbol || !quantity || !buy_price) {
      return res.status(400).json({ error: "coin_id, coin_name, coin_symbol, quantity, and buy_price are required." });
    }
    if (typeof quantity !== "number" || quantity <= 0) {
      return res.status(400).json({ error: "Quantity must be a positive number." });
    }
    if (typeof buy_price !== "number" || buy_price <= 0) {
      return res.status(400).json({ error: "Buy price must be a positive number." });
    }

    const db = getDB();
    db.run(
      "INSERT INTO portfolio (user_id, coin_id, coin_name, coin_symbol, coin_image, quantity, buy_price, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [req.user.id, coin_id.trim(), coin_name.trim(), coin_symbol.trim().toUpperCase(), coin_image || null, quantity, buy_price, (notes || "").trim()]
    );
    saveDB();

    const inserted = db.exec("SELECT last_insert_rowid() as id");
    const newId = inserted[0].values[0][0];
    const item = rowsToObjects(db.exec("SELECT * FROM portfolio WHERE id = ?", [newId]))[0];

    res.status(201).json({ message: `${coin_name} added to portfolio!`, item });
  } catch (err) {
    console.error("Portfolio POST error:", err);
    res.status(500).json({ error: "Failed to add to portfolio." });
  }
});

// PUT /api/portfolio/:id — update quantity/buy_price/notes
router.put("/:id", authenticateToken, (req, res) => {
  try {
    const entryId = parseInt(req.params.id, 10);
    if (isNaN(entryId)) return res.status(400).json({ error: "Invalid entry ID." });

    const { quantity, buy_price, notes } = req.body;
    if (quantity !== undefined && (typeof quantity !== "number" || quantity <= 0)) {
      return res.status(400).json({ error: "Quantity must be a positive number." });
    }
    if (buy_price !== undefined && (typeof buy_price !== "number" || buy_price <= 0)) {
      return res.status(400).json({ error: "Buy price must be a positive number." });
    }

    const db = getDB();
    const existing = db.exec(
      "SELECT * FROM portfolio WHERE id = ? AND user_id = ?",
      [entryId, req.user.id]
    );
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: "Portfolio entry not found." });
    }

    const current = rowsToObjects(existing)[0];
    const newQty = quantity ?? current.quantity;
    const newPrice = buy_price ?? current.buy_price;
    const newNotes = notes !== undefined ? notes.trim() : current.notes;

    db.run(
      "UPDATE portfolio SET quantity = ?, buy_price = ?, notes = ? WHERE id = ? AND user_id = ?",
      [newQty, newPrice, newNotes, entryId, req.user.id]
    );
    saveDB();

    const updated = rowsToObjects(db.exec("SELECT * FROM portfolio WHERE id = ?", [entryId]))[0];
    res.json({ message: "Portfolio updated!", item: updated });
  } catch (err) {
    console.error("Portfolio PUT error:", err);
    res.status(500).json({ error: "Failed to update portfolio." });
  }
});

// DELETE /api/portfolio/:id — remove a holding
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const entryId = parseInt(req.params.id, 10);
    if (isNaN(entryId)) return res.status(400).json({ error: "Invalid entry ID." });

    const db = getDB();
    const existing = db.exec(
      "SELECT id, coin_name FROM portfolio WHERE id = ? AND user_id = ?",
      [entryId, req.user.id]
    );
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: "Portfolio entry not found." });
    }
    const coinName = existing[0].values[0][1];

    db.run("DELETE FROM portfolio WHERE id = ? AND user_id = ?", [entryId, req.user.id]);
    saveDB();
    res.json({ message: `${coinName} removed from portfolio.` });
  } catch (err) {
    console.error("Portfolio DELETE error:", err);
    res.status(500).json({ error: "Failed to remove from portfolio." });
  }
});

export default router;
