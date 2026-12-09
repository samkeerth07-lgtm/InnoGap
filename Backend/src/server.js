require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./config/db");
const { connectRedis } = require("./config/redis");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await Promise.all([connectDB(), connectRedis()]);

  app.listen(PORT, () => {
    console.log(`InnoGap backend running on port ${PORT}`);
  });
};

startServer();
