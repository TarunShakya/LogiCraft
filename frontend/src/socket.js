import { io } from "socket.io-client";

let socket = null;

export function getSocket() {
  const token = localStorage.getItem("token");

  if (!socket) {
    const url =
      import.meta.env.VITE_API_URL?.replace("/api", "") ||
      "https://logicraft-d1m1.onrender.com";

    socket = io(url, {
      transports: ["websocket", "polling"],
      auth: { token },
      autoConnect: false,
    });
  }

  // Har baar latest token rakho, login ke baad token badal sakta hai
  socket.auth = { token };

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
}

