const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  user: "postgres",
  host: "db", // Docker service name
  database: "idea_db",
  password: "postgres",
  port: 5432,
});

// GET all ideas
app.get("/ideas", async (req, res) => {
  const result = await pool.query("SELECT * FROM ideas ORDER BY id DESC");
  res.json(result.rows);
});

// POST new idea
app.post("/ideas", async (req, res) => {
  const { text } = req.body;
  if (!text || text.length > 280) return res.status(400).json({ message: "Invalid text" });

  const result = await pool.query("INSERT INTO ideas (text) VALUES ($1) RETURNING *", [text]);
  res.json(result.rows[0]);
});

// POST upvote
app.post("/ideas/:id/upvote", async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    "UPDATE ideas SET upvotes = upvotes + 1 WHERE id = $1 RETURNING *",
    [id]
  );
  res.json(result.rows[0]);
});

app.listen(5002, () => console.log("Backend running on port 5002"));