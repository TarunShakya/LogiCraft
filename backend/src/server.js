import dotenv from 'dotenv';
import app from './app.js';
import { createServer } from "http";
import { Server } from "socket.io";
import { createClient } from "redis";

import connectDB from './config/db.js';
dotenv.config();

const PORT = process.env.PORT || 5000;
// MongoDB connect
await connectDB();

// ✅ REDIS - Upstash + Docker + Local - Teenon chalega!
let redisClient = null;

if (process.env.REDIS_URL) {
  redisClient = createClient({
    url: process.env.REDIS_URL,
    socket: {
      // Upstash (rediss://) ke liye TLS chahiye!
      tls: process.env.REDIS_URL.startsWith("rediss://") ? true : false,
      reconnectStrategy: false,
      connectTimeout: 5000
    }
  });

  redisClient.on("error", (err) => console.log("Redis Error Full:", err));
  redisClient.on("connect", () => console.log("✅ Redis Connected!"));

  // Await mat karo - Background me connect hone do, Server ko mat roko!
  redisClient.connect().catch((e) => {
    console.log("Redis nahi chala, bina Redis ke chalega:", e.message);
  });
} else {
  console.log("⚠️ REDIS_URL nahi hai, bina Redis ke chalega!");
}

// Taaki routes me bhi Redis use kar sako
app.set("redis", redisClient);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000", "https://logicraft-d1m1.onrender.com", "https://logicraft.vercel.app"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);
  socket.on("disconnect", () => console.log("🔴 User disconnected:", socket.id));
});

httpServer.listen(PORT, () => console.log(`Server + Socket running on ${PORT}`));