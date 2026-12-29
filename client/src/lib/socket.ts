import { io } from "socket.io-client";
import { useSessionStore } from "../stores/sessionStore";

const BASE = import.meta.env.VITE_API_URL ?? "";

export const socket = io(BASE, { autoConnect: false });

export function connectSocket() {
  const { clientId, nickname, color } = useSessionStore.getState();
  socket.auth = { clientId, nickname, color };
  if (!socket.connected) socket.connect();
}