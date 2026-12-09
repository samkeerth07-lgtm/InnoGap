const dns = require("dns");
const mongoose = require("mongoose");

let isConnected = false;

/**
 * Connects Express backend to MongoDB (MongoDB Atlas or local).
 * Automatically falls back to public DNS servers if Windows/local DNS refuses
 * MongoDB Atlas SRV lookups (querySrv ECONNREFUSED).
 */
const connectDB = async () => {
  const uri = (process.env.MONGODB_URI || "").trim();

  if (!uri) {
    console.warn(
      "[MongoDB] MONGODB_URI is not set in Backend/.env. Running without database persistence."
    );
    isConnected = false;
    return false;
  }

  const attemptConnect = async () => {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
  };

  try {
    try {
      await attemptConnect();
    } catch (firstErr) {
      if (
        uri.startsWith("mongodb+srv://") &&
        /querySrv|ECONNREFUSED|ETIMEOUT|ENOTFOUND/i.test(firstErr.message)
      ) {
        console.warn(
          "[MongoDB] SRV DNS lookup failed on default resolver; retrying with public DNS (8.8.8.8, 1.1.1.1)..."
        );
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await attemptConnect();
      } else {
        throw firstErr;
      }
    }

    isConnected = true;
    console.log(`[MongoDB] Connected successfully to database: ${mongoose.connection.name}`);

    mongoose.connection.on("disconnected", () => {
      isConnected = false;
      console.warn("[MongoDB] Disconnected from database.");
    });

    mongoose.connection.on("reconnected", () => {
      isConnected = true;
      console.log("[MongoDB] Reconnected to database.");
    });

    return true;
  } catch (err) {
    isConnected = false;
    console.error("[MongoDB] Initial connection failed:", err.message);
    return false;
  }
};

const isDbConnected = () =>
  isConnected && mongoose.connection.readyState === 1;

module.exports = {
  connectDB,
  isDbConnected,
};
