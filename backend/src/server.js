import dotenv from 'dotenv';
import app from './app.js';
import { createServer } from "http";
import { Server } from "socket.io";
import { createClient } from "redis";

import connectDB from './config/db.js';
dotenv.config();

const PORT = process.env.PORT || 5000;
//【entity-MongoDB¦canonical_name=MongoDB】 connect
await connectDB();

// ✅ REDIS - Counter pe Menu Card! (Yaad hai na?)
const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379"
});
redisClient.on("error", (err) => console.log("Redis Error:", err.message));
redisClient.on("connect", () => console.log("✅ Redis Connected!"));
try { await redisClient.connect(); } catch (e) { console.log("Redis nahi chala, bina Redis ke chalega:", e.message); }
// Taaki routes me bhi Redis use kar sako
app.set("redis", redisClient);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: ["http://localhost:5173", "http://localhost:3000"], methods: ["GET", "POST"] }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);
  socket.on("disconnect", () => console.log("🔴 User disconnected:", socket.id));
});

httpServer.listen(PORT, () => console.log("Server + Socket running on 5000"));