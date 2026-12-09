const { createClient } = require("redis");

let client = null;
let connected = false;

const connectRedis = async () => {
  const url = (process.env.REDIS_URL || "").trim();
  if (!url) {
    console.warn("[Redis] REDIS_URL is not set in Backend/.env. Using in-memory rate limiting.");
    connected = false;
    return false;
  }

  try {
    client = createClient({
      url,
      socket: {
        connectTimeout: 4000,
        reconnectStrategy: (retries) => {
          if (retries > 3) return false;
          return Math.min(retries * 500, 2000);
        },
      },
    });

    client.on("error", (err) => {
      connected = false;
      console.warn("[Redis] Client error:", err.message);
    });

    client.on("ready", () => {
      connected = true;
      console.log("[Redis] Connected successfully.");
    });

    await client.connect();
    connected = true;
    return true;
  } catch (err) {
    connected = false;
    console.warn("[Redis] Initial connection failed:", err.message);
    return false;
  }
};

const getRedisClient = () => client;

const isRedisConnected = () => Boolean(connected && client && client.isReady);

module.exports = {
  connectRedis,
  getRedisClient,
  isRedisConnected,
};
