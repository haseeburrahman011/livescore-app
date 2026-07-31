import { io, Socket } from "socket.io-client";

// URL of the standalone Socket.io server (deployed separately on Render).
// Set NEXT_PUBLIC_SOCKET_URL in .env.local — e.g. http://localhost:4000 in dev.
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";

let socket: Socket | null = null;

// Reuses a single socket connection across the app instead of
// opening a new one every time a component mounts.
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ["websocket"],
    });
  }
  return socket;
}
