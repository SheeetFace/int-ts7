import { create } from "zustand";
import { toast } from "sonner";
import type { Board, CanvasElement } from "../types/canvas";
import { api } from "../lib/api";
import { socket } from "../lib/socket";
import { useSessionStore } from "./sessionStore";

type Status = "idle" | "loading" | "ready" | "error";

interface BoardsState {
  boards: Board[];
  status: Status;
  loadBoards: () => Promise<void>;
  refreshBoards: () => Promise<void>;
  resync: () => void;
  applySnapshot: (board: Board) => void;
  dropBoard: (id: string) => void;
  createBoard: (name: string) => Promise<string | null>;
  renameBoard: (id: string, name: string) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  addElement: (boardId: string, el: CanvasElement) => void;
  moveElement: (boardId: string, el: CanvasElement) => void;
  removeElement: (boardId: string, id: string) => void;
  applyRemoteAdd: (boardId: string, el: CanvasElement) => void;
  applyRemoteRemove: (boardId: string, id: string) => void;
}

const toDto = (el: CanvasElement) => {
  const { id, type, ...props } = el;
  return { id, type, props };
};

const patchBoard = (boards: Board[], boardId: string, fn: (b: Board) => Board) =>
  boards.map((b) => (b.id === boardId ? fn(b) : b));

const patchElements = (b: Board, fn: (els: CanvasElement[]) => CanvasElement[]) => ({
  ...b,
  pages: b.pages.map((p, i) => (i === 0 ? { ...p, elements: fn(p.elements) } : p)),
});

export const useBoardsStore = create<BoardsState>((set, get) => {
  const applyAdd = (boardId: string, el: CanvasElement) =>
    set((s) => ({
      boards: patchBoard(s.boards, boardId, (b) =>
        patchElements(b, (els) => [...els.filter((e) => e.id !== el.id), el]),
      ),
    }));

  const applyRemove = (boardId: string, id: string) =>
    set((s) => ({ boards: patchBoard(s.boards, boardId, (b) => patchElements(b, (els) => els.filter((e) => e.id !== id))) }));

  const syncAdd = (boardId: string, el: CanvasElement) => {
    const pageId = get().boards.find((b) => b.id === boardId)?.pages[0]?.id;
    if (!pageId) return;
    socket.emit("element:add", { boardId, pageId, element: toDto(el) });
  };

  const syncRemove = (boardId: string, id: string) => {
    socket.emit("element:remove", { boardId, elementId: id });
  };

  return {
    boards: [],
    status: "idle",

    loadBoards: async () => {
      const { status } = get();
      if (status === "loading" || status === "ready") return;
      set({ status: "loading" });
      try {
        const boards = await api.get<Board[]>("/boards");
        set({ boards, status: "ready" });
      } catch {
        set({ status: "error" });
      }
    },

    refreshBoards: async () => {
      try {
        const boards = await api.get<Board[]>("/boards");
        set({ boards, status: "ready" });
      } catch { }
    },

    resync: () => {
      set({ status: "idle" });
      void get().loadBoards();
    },

    applySnapshot: (board) =>
      set((s) => ({
        status: "ready",
        boards: s.boards.some((b) => b.id === board.id)
          ? s.boards.map((b) => (b.id === board.id ? board : b))
          : [board, ...s.boards],
      })),

    dropBoard: (id) =>
      set((s) => ({ status: "ready", boards: s.boards.filter((b) => b.id !== id) })),

    createBoard: async (name) => {
      try {
        const nickname = useSessionStore.getState().nickname ?? "Anon";
        const board = await api.post<Board>("/boards", { name, createdBy: nickname });
        set((s) => ({ boards: [board, ...s.boards] }));
        return board.id;
      } catch {
        toast.error("Couldn't create board");
        return null;
      }
    },

    renameBoard: async (id, name) => {
      const prev = get().boards;
      set({ boards: prev.map((b) => (b.id === id ? { ...b, name } : b)) });
      try {
        await api.patch(`/boards/${id}`, { name });
      } catch {
        set({ boards: prev });
        toast.error("Couldn't rename board");
      }
    },

    deleteBoard: async (id) => {
      const prev = get().boards;
      set((s) => ({ boards: s.boards.filter((b) => b.id !== id) }));
      try {
        await api.del(`/boards/${id}`);
      } catch {
        set({ boards: prev });
        toast.error("Couldn't delete board");
      }
    },

    addElement: (boardId, el) => {
      applyAdd(boardId, el);
      syncAdd(boardId, el);
    },

    moveElement: (boardId, el) => {
      set((s) => ({
        boards: patchBoard(s.boards, boardId, (b) => patchElements(b, (els) => els.map((e) => (e.id === el.id ? el : e)))),
      }));
      syncAdd(boardId, el);
    },

    removeElement: (boardId, id) => {
      applyRemove(boardId, id);
      syncRemove(boardId, id);
    },

    applyRemoteAdd: (boardId, el) => applyAdd(boardId, el),

    applyRemoteRemove: (boardId, id) => applyRemove(boardId, id),
  };
});