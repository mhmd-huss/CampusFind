import express from "express";
import cors from "cors";
import pool from "./config/database.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database check failed:", error.message);
    res.status(500).json({ status: "error", database: "not connected" });
  }
});

export default app;
