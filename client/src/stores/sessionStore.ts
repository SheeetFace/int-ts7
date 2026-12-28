import { create } from "zustand";
import { persist } from "zustand/middleware";
import { USER_COLORS } from "../lib/constants";

const randomColor = () => USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];

interface SessionState {
  clientId: string;
  nickname: string | null;
  color: string;
  signIn: (nickname: string) => void;
  signOut: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      clientId: crypto.randomUUID(),
      nickname: null,
      color: randomColor(),
      signIn: (nickname) => set({ nickname: nickname.trim() }),
      signOut: () => set({ nickname: null }),
    }),
    { name: "ts7:session" },
  ),
);