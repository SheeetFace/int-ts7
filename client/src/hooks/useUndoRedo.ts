import { useEffect, useState } from "react";
import { toast } from "sonner";
import { socket } from "../lib/socket";

export interface UndoRedo {
  canUndo: boolean;
  canRedo: boolean;
  undoTitle: string | null;
  redoTitle: string | null;
  onUndo: () => void;
  onRedo: () => void;
}

interface ServerState {
  canUndo: boolean;
  canRedo: boolean;
  undoTitle: string | null;
  redoTitle: string | null;
}

const EMPTY: ServerState = { canUndo: false, canRedo: false, undoTitle: null, redoTitle: null };

export function useUndoRedo(boardId: string | undefined): UndoRedo {
  const [state, setState] = useState<ServerState>(EMPTY);

  useEffect(() => {
    if (!boardId) return;
    const onState = (s: ServerState) => setState(s);
    const onDone = ({ mode, title }: { mode: "undo" | "redo"; title: string }) =>
      toast(`${mode === "undo" ? "Undo" : "Redo"}: ${title}`);
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === "z") {
        e.preventDefault();
        socket.emit(e.shiftKey ? "redo:request" : "undo:request", { boardId });
      } else if (key === "y") {
        e.preventDefault();
        socket.emit("redo:request", { boardId });
      }
    };
    socket.on("undo:state", onState);
    socket.on("action:done", onDone);
    window.addEventListener("keydown", onKey);
    return () => {
      socket.off("undo:state", onState);
      socket.off("action:done", onDone);
      window.removeEventListener("keydown", onKey);
      setState(EMPTY);
    };
  }, [boardId]);

  return {
    ...state,
    onUndo: () => {
      if (boardId) socket.emit("undo:request", { boardId });
    },
    onRedo: () => {
      if (boardId) socket.emit("redo:request", { boardId });
    },
  };
}