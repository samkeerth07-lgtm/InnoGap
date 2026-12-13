import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import express from "express"
import { connectDB } from "../Database/database.mjs"; 
import authRouter from "./routes/databaseroutes.mjs";
import cors from "cors"

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());
app.use("/api", authRouter);

connectDB();

app.listen(PORT, () => {
  console.log(`InnoGap backend running on port ${PORT}`);
});