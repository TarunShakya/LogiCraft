import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { createServer } from "http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { createClient } from "redis";
import connectDB from './config/db.js';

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
      keepAlive: 10000, // ✅ NEW - Har 10 sec me "Hello" bolte raho, Upstash connection na kaate!
      reconnectStrategy: (retries) => {
        if (retries > 5) return false; // 5 baar try karo, phir chhod do!
        return Math.min(retries * 100, 3000); // Thoda ruk ke phir try karo!
      },
      connectTimeout: 5000
    }
  });

  // ✅ Socket closed wala Error mat dikhao - Ye Upstash ka normal hai!
  redisClient.on("error", (err) => {
    if (err.message && err.message.includes("Socket closed")) return;
    console.log("Redis Error:", err.message);
  });
  redisClient.on("connect", () => console.log("✅ Redis Connected!"));
  redisClient.on("reconnecting", () => console.log("🔄 Redis Reconnecting..."));

  // Await mat karo - Background me connect hone do!
  redisClient.connect().catch((e) => {
    console.log("Redis nahi chala, bina Redis ke chalega:", e.message);
  });
} else {
  console.log("⚠ REDIS_URL nahi hai, bina Redis ke chalega!");
}

// Taaki routes me bhi Redis use kar sako
app.set("redis", redisClient);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      "https://logi-craft-ten.vercel.app"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true
  }
});

app.set("io", io);

// ✅ Socket pe login check - bina token wala bahar
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("No token"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    next();
  } catch (e) {
    return next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id, socket.user?.role);

  socket.join(`user:${socket.user.id}`);
  socket.join(`role:${socket.user.role}`);

  socket.on("disconnect", () => console.log("🔴 User disconnected:", socket.id));
});

httpServer.listen(PORT, () => console.log(`Server + Socket running on ${PORT}`));