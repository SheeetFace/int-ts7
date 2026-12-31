import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { socket } from "../lib/socket";
import { usePendingStore } from "../stores/pendingStore";

export interface UndoRedo {
  canUndo: boolean;
  canRedo: boolean;
  busy: boolean;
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
  const [busy, setBusy] = useState(false);
  const outstanding = useRef(0);

  const request = useCallback(
    (mode: "undo" | "redo") => {
      if (!boardId || outstanding.current > 0) return;
      outstanding.current += 1;
      setBusy(true);
      usePendingStore.getState().begin();
      socket.emit(`${mode}:request`, { boardId });
    },
    [boardId],
  );

  useEffect(() => {
    if (!boardId) return;
    const { end } = usePendingStore.getState();

    const drain = () => {
      while (outstanding.current > 0) {
        outstanding.current -= 1;
        end();
      }
      setBusy(false);
    };
    const onState = (s: ServerState) => {
      setState(s);
      if (outstanding.current > 0) {
        outstanding.current -= 1;
        end();
        if (outstanding.current === 0) setBusy(false);
      }
    };
    const onDone = ({ mode, title }: { mode: "undo" | "redo"; title: string }) =>
      toast(`${mode === "undo" ? "Undo" : "Redo"}: ${title}`);
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === "z") {
        e.preventDefault();
        request(e.shiftKey ? "redo" : "undo");
      } else if (key === "y") {
        e.preventDefault();
        request("redo");
      }
    };

    socket.on("undo:state", onState);
    socket.on("action:done", onDone);
    socket.on("disconnect", drain);
    window.addEventListener("keydown", onKey);
    return () => {
      drain();
      socket.off("undo:state", onState);
      socket.off("action:done", onDone);
      socket.off("disconnect", drain);
      window.removeEventListener("keydown", onKey);
      setState(EMPTY);
    };
  }, [boardId, request]);

  return { ...state, busy, onUndo: () => request("undo"), onRedo: () => request("redo") };
}