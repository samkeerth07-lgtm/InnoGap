const express = require("express");
const { isDbConnected } = require("./config/db");
const { isRedisConnected } = require("./config/redis");

const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:5173");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json({ limit: "2mb" }));

const analysisRoutes = require("./routes/analysisroutes");

app.use("/api", analysisRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    message: "InnoGap backend is working",
    database: isDbConnected() ? "connected" : "disconnected",
    redis: isRedisConnected() ? "connected" : "disconnected",
  });
});

module.exports = app;
