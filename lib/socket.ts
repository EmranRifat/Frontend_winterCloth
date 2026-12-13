import { io, type Socket } from "socket.io-client";

let socketInstance: Socket | null = null;

export function getSocketUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8080";
  return raw.replace(/\/+$/, "");
}

export function getOrderSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io(getSocketUrl(), {
      path: "/socket.io",
      transports: ["websocket", "polling"],
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 10000,
      withCredentials: false,
    });
  }
  return socketInstance;
}
