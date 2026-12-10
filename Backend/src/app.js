const express = require("express");

const app = express();

app.use((req, res, next) => {
  const allowedOrigins = new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://[::1]:5173"
  ]);
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  }
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

const analysisRoutes = require("./routes/analysisroutes");

app.use("/api", analysisRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    message: "InnoGap backend is working"
  });
});

module.exports = app;