import { useEffect } from "react";
import { useBoardsStore } from "../stores/boardsStore";

export function useBoardUndo(boardId: string | undefined) {
  const undo = useBoardsStore((s) => s.undo);
  const canUndo = useBoardsStore((s) => (boardId ? (s.history[boardId]?.length ?? 0) > 0 : false));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.key.toLowerCase() !== "z") return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (boardId) undo(boardId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [boardId, undo]);

  return { onUndo: () => boardId && undo(boardId), canUndo };
}