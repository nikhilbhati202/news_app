import { io, type Socket } from "socket.io-client";

// Browsers connect to the same origin used for REST calls, minus the /api/v1
// prefix — Socket.IO owns its own /socket.io/ path at the API's root.
function getSocketOrigin(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
  return apiUrl.replace(/\/api\/v1\/?$/, "");
}

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(getSocketOrigin(), {
      withCredentials: true,
      transports: ["websocket"],
      autoConnect: true,
    });
  }
  return socket;
}
