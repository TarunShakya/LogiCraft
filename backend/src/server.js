import dotenv from 'dotenv';
import app from './app.js';
import { createServer } from "http";
import { Server } from "socket.io";

import connectDB from './config/db.js';
dotenv.config();

const PORT = process.env.PORT || 5000;
//MongoDB connect
await connectDB();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);
  socket.on("disconnect", () => console.log("🔴 User disconnected:", socket.id));
});


httpServer.listen(PORT, () => console.log("Server + Socket running on 5000"));