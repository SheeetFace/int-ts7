import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Board {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

const seedTemp: Board[] = [
  { id: "1", name: "1", createdAt: 1766667540000, updatedAt: 1766919540000 },
  { id: "2", name: "2", createdAt: 1766581140000, updatedAt: 1766833140000 },
  { id: "3", name: "3", createdAt: 1766422740000, updatedAt: 1766494740000 },
];


interface BoardsState {
  boards: Board[];
  createBoard: (name: string) => void;
  renameBoard: (id: string, name: string) => void;
  deleteBoard: (id: string) => void;
  restoreBoard: (board: Board, index: number) => void;
}

export const useBoardsStore = create<BoardsState>()(
  persist(
    (set) => ({
      boards: seedTemp,
      createBoard: (name) =>
        set((s) => ({
          boards: [{ id: crypto.randomUUID(), name, createdAt: Date.now(), updatedAt: Date.now() }, ...s.boards],
        })),
      renameBoard: (id, name) =>
        set((s) => ({ boards: s.boards.map((b) => (b.id === id ? { ...b, name, updatedAt: Date.now() } : b)) })),
      deleteBoard: (id) => set((s) => ({ boards: s.boards.filter((b) => b.id !== id) })),
      restoreBoard: (board, index) =>
        set((s) => {
          const boards = [...s.boards];
          boards.splice(Math.min(index, boards.length), 0, board);
          return { boards };
        }),
    }),
    { name: "ts7:boards" },
  ),
);