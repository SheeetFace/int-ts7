// import { create } from "zustand";
// import { toast } from "sonner";
// import type { Board, BoardOp, CanvasElement } from "../types/canvas";
// import { api } from "../lib/api";
// import { socket } from "../lib/socket";

// type Status = "idle" | "loading" | "ready" | "error";

// interface BoardsState {
//   boards: Board[];
//   status: Status;
//   history: Record<string, BoardOp[]>;
//   loadBoards: () => Promise<void>;
//   resync: () => void;
//   createBoard: (name: string) => Promise<string | null>;
//   renameBoard: (id: string, name: string) => Promise<void>;
//   deleteBoard: (id: string) => Promise<void>;
//   addElement: (boardId: string, el: CanvasElement) => void;
//   moveElement: (boardId: string, el: CanvasElement) => void;
//   removeElement: (boardId: string, id: string) => void;
//   applyRemoteAdd: (boardId: string, el: CanvasElement) => void;
//   applyRemoteRemove: (boardId: string, id: string) => void;
//   undo: (boardId: string) => void;
// }

// const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// const toDto = (el: CanvasElement) => {
//   const { id, type, ...props } = el;
//   return { id, type, props };
// };

// const patchBoard = (boards: Board[], boardId: string, fn: (b: Board) => Board) =>
//   boards.map((b) => (b.id === boardId ? fn(b) : b));

// const patchElements = (b: Board, fn: (els: CanvasElement[]) => CanvasElement[]) => ({
//   ...b,
//   pages: b.pages.map((p, i) => (i === 0 ? { ...p, elements: fn(p.elements) } : p)),
// });

// export const useBoardsStore = create<BoardsState>((set, get) => {
//   const pushOp = (boardId: string, op: BoardOp) =>
//     set((s) => ({ history: { ...s.history, [boardId]: [...(s.history[boardId] ?? []), op] } }));

//   const applyAdd = (boardId: string, el: CanvasElement) =>
//     set((s) => ({
//       boards: patchBoard(s.boards, boardId, (b) =>
//         patchElements(b, (els) => [...els.filter((e) => e.id !== el.id), el]),
//       ),
//     }));

//   const applyRemove = (boardId: string, id: string) =>
//     set((s) => ({ boards: patchBoard(s.boards, boardId, (b) => patchElements(b, (els) => els.filter((e) => e.id !== id))) }));

//   const syncAdd = (boardId: string, el: CanvasElement) => {
//     const pageId = get().boards.find((b) => b.id === boardId)?.pages[0]?.id;
//     if (!pageId) return;
//     socket.emit("element:add", { boardId, pageId, element: toDto(el) });
//   };

//   const syncRemove = (boardId: string, id: string) => {
//     socket.emit("element:remove", { boardId, elementId: id });
//   };

//   return {
//     boards: [],
//     status: "idle",
//     history: {},

//     loadBoards: async () => {
//       const { status } = get();
//       if (status === "loading" || status === "ready") return;
//       set({ status: "loading" });
//       try {
//         const [boards] = await Promise.all([api.get<Board[]>("/boards"), delay(1000)]);
//         set({ boards, status: "ready" });
//       } catch {
//         set({ status: "error" });
//       }
//     },

//     resync: () => {
//       set({ status: "idle" });
//       void get().loadBoards();
//     },

//     createBoard: async (name) => {
//       try {
//         const board = await api.post<Board>("/boards", { name });
//         set((s) => ({ boards: [board, ...s.boards] }));
//         return board.id;
//       } catch {
//         toast.error("Couldn't create board");
//         return null;
//       }
//     },

//     renameBoard: async (id, name) => {
//       const prev = get().boards;
//       set({ boards: prev.map((b) => (b.id === id ? { ...b, name } : b)) });
//       try {
//         await api.patch(`/boards/${id}`, { name });
//       } catch {
//         set({ boards: prev });
//         toast.error("Couldn't rename board");
//       }
//     },

//     deleteBoard: async (id) => {
//       const prev = get().boards;
//       set((s) => {
//         const history = { ...s.history };
//         delete history[id];
//         return { boards: s.boards.filter((b) => b.id !== id), history };
//       });
//       try {
//         await api.del(`/boards/${id}`);
//       } catch {
//         set({ boards: prev });
//         toast.error("Couldn't delete board");
//       }
//     },

//     addElement: (boardId, el) => {
//       applyAdd(boardId, el);
//       pushOp(boardId, { type: "add", element: el });
//       syncAdd(boardId, el);
//     },

//     moveElement: (boardId, el) => {
//       set((s) => ({
//         boards: patchBoard(s.boards, boardId, (b) => patchElements(b, (els) => els.map((e) => (e.id === el.id ? el : e)))),
//       }));
//       syncAdd(boardId, el);
//     },

//     removeElement: (boardId, id) => {
//       const el = get().boards.find((b) => b.id === boardId)?.pages[0]?.elements.find((e) => e.id === id);
//       if (!el) return;
//       applyRemove(boardId, id);
//       pushOp(boardId, { type: "remove", element: el });
//       syncRemove(boardId, id);
//     },

//     applyRemoteAdd: (boardId, el) => applyAdd(boardId, el),

//     applyRemoteRemove: (boardId, id) => applyRemove(boardId, id),

//     undo: (boardId) => {
//       const stack = get().history[boardId] ?? [];
//       const op = stack[stack.length - 1];
//       if (!op) return;
//       set((s) => ({ history: { ...s.history, [boardId]: stack.slice(0, -1) } }));
//       if (op.type === "add") {
//         applyRemove(boardId, op.element.id);
//         syncRemove(boardId, op.element.id);
//       } else {
//         applyAdd(boardId, op.element);
//         syncAdd(boardId, op.element);
//       }
//     },
//   };
// });

import { create } from "zustand";
import { toast } from "sonner";
import type { Board, CanvasElement } from "../types/canvas";
import { api } from "../lib/api";
import { socket } from "../lib/socket";

type Status = "idle" | "loading" | "ready" | "error";

interface BoardsState {
  boards: Board[];
  status: Status;
  loadBoards: () => Promise<void>;
  resync: () => void;
  createBoard: (name: string) => Promise<string | null>;
  renameBoard: (id: string, name: string) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  addElement: (boardId: string, el: CanvasElement) => void;
  moveElement: (boardId: string, el: CanvasElement) => void;
  removeElement: (boardId: string, id: string) => void;
  applyRemoteAdd: (boardId: string, el: CanvasElement) => void;
  applyRemoteRemove: (boardId: string, id: string) => void;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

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
        const [boards] = await Promise.all([api.get<Board[]>("/boards"), delay(1000)]);
        set({ boards, status: "ready" });
      } catch {
        set({ status: "error" });
      }
    },

    resync: () => {
      set({ status: "idle" });
      void get().loadBoards();
    },

    createBoard: async (name) => {
      try {
        const board = await api.post<Board>("/boards", { name });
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