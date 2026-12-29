import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Board, BoardOp, BoardPage, CanvasElement } from "../types/canvas";

const emptyPage = (): BoardPage => ({ id: crypto.randomUUID(), name: "Page 1", elements: [] });

interface BoardsState {
  boards: Board[];
  history: Record<string, BoardOp[]>;
  createBoard: (name: string) => void;
  renameBoard: (id: string, name: string) => void;
  deleteBoard: (id: string) => void;
  restoreBoard: (board: Board, index: number) => void;
  addElement: (boardId: string, el: CanvasElement) => void;
  removeElement: (boardId: string, id: string) => void;
  undo: (boardId: string) => void;
}

export const useBoardsStore = create<BoardsState>()(
  persist(
    (set) => ({
      boards: [],
      history: {},

      createBoard: (name) =>
        set((s) => ({
          boards: [{ id: crypto.randomUUID(), name, createdAt: Date.now(), pages: [emptyPage()] }, ...s.boards],
        })),

      renameBoard: (id, name) =>
        set((s) => ({ boards: s.boards.map((b) => (b.id === id ? { ...b, name } : b)) })),

      deleteBoard: (id) =>
        set((s) => {
          const { [id]: _, ...restHistory } = s.history;
          return { boards: s.boards.filter((b) => b.id !== id), history: restHistory };
        }),

      restoreBoard: (board, index) =>
        set((s) => {
          const boards = [...s.boards];
          boards.splice(Math.min(index, boards.length), 0, board);
          return { boards };
        }),

      addElement: (boardId, el) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId
              ? { ...b, pages: b.pages.map((p, i) => (i === 0 ? { ...p, elements: [...p.elements, el] } : p)) }
              : b,
          ),
          history: { ...s.history, [boardId]: [...(s.history[boardId] ?? []), { type: "add", element: el }] },
        })),

      removeElement: (boardId, id) =>
        set((s) => {
          const el = s.boards.find((b) => b.id === boardId)?.pages[0]?.elements.find((e) => e.id === id);
          if (!el) return s;
          return {
            boards: s.boards.map((b) =>
              b.id === boardId
                ? { ...b, pages: b.pages.map((p, i) => (i === 0 ? { ...p, elements: p.elements.filter((e) => e.id !== id) } : p)) }
                : b,
            ),
            history: { ...s.history, [boardId]: [...(s.history[boardId] ?? []), { type: "remove", element: el }] },
          };
        }),

      undo: (boardId) =>
        set((s) => {
          const stack = s.history[boardId] ?? [];
          const op = stack[stack.length - 1];
          if (!op) return s;
          return {
            boards: s.boards.map((b) =>
              b.id === boardId
                ? {
                  ...b,
                  pages: b.pages.map((p, i) => {
                    if (i !== 0) return p;
                    return op.type === "add"
                      ? { ...p, elements: p.elements.filter((el) => el.id !== op.element.id) }
                      : { ...p, elements: [...p.elements, op.element] };
                  }),
                }
                : b,
            ),
            history: { ...s.history, [boardId]: stack.slice(0, -1) },
          };
        }),
    }),
    { name: "ts7:boards", partialize: (state) => ({ boards: state.boards }) },
  ),
);