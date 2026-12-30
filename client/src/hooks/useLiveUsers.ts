import { useEffect, useRef, useState } from "react";
import { socket } from "../lib/socket";
import type { CanvasElement } from "../types/canvas";
import type { OnlineUser } from "./useBoardSocket";

export interface RemoteCursor {
  id: string;
  user: OnlineUser;
  x: number;
  y: number;
}

export function useLiveCollab(boardId: string | undefined, draft: CanvasElement | null) {
  const [cursors, setCursors] = useState<Record<string, RemoteCursor>>({});
  const [drafts, setDrafts] = useState<Record<string, CanvasElement>>({});
  const lastCursor = useRef(0);
  const lastDraft = useRef(0);
  const lastMove = useRef(0);
  const draftId = useRef<string | null>(null);
  const endTimers = useRef(new Map<string, number>());

  useEffect(() => {
    if (!boardId) return;

    const dropCursor = (id: string) =>
      setCursors((c) => {
        const { [id]: _, ...rest } = c;
        return rest;
      });

    const dropDraft = (id: string) => {
      const t = endTimers.current.get(id);
      if (t) {
        clearTimeout(t);
        endTimers.current.delete(id);
      }
      setDrafts((d) => {
        const { [id]: _, ...rest } = d;
        return rest;
      });
    };

    const onCursor = ({ id, user, x, y }: { id: string; user: OnlineUser; x: number | null; y: number | null }) => {
      if (x === null || y === null) return dropCursor(id);
      setCursors((c) => ({ ...c, [id]: { id, user, x, y } }));
    };
    const onLeft = ({ id }: { id: string }) => dropCursor(id);
    const onDraft = ({ element }: { element: CanvasElement }) => setDrafts((d) => ({ ...d, [element.id]: element }));
    const onDraftEnd = ({ id }: { id: string }) => {
      if (endTimers.current.has(id)) return;
      endTimers.current.set(id, window.setTimeout(() => dropDraft(id), 1500));
    };
    const onAdded = ({ element }: { element: CanvasElement }) => dropDraft(element.id);

    socket.on("cursor:moved", onCursor);
    socket.on("cursor:left", onLeft);
    socket.on("draft:updated", onDraft);
    socket.on("draft:ended", onDraftEnd);
    socket.on("element:added", onAdded);

    return () => {
      if (draftId.current) socket.emit("draft:end", { boardId, elementId: draftId.current });
      draftId.current = null;
      for (const t of endTimers.current.values()) clearTimeout(t);
      endTimers.current.clear();
      socket.off("cursor:moved", onCursor);
      socket.off("cursor:left", onLeft);
      socket.off("draft:updated", onDraft);
      socket.off("draft:ended", onDraftEnd);
      socket.off("element:added", onAdded);
      setCursors({});
      setDrafts({});
    };
  }, [boardId]);

  useEffect(() => {
    if (!boardId) return;
    if (draft) {
      draftId.current = draft.id;
      const now = performance.now();
      if (now - lastDraft.current > 40) {
        lastDraft.current = now;
        socket.emit("draft:update", { boardId, element: draft });
      }
    } else if (draftId.current) {
      socket.emit("draft:end", { boardId, elementId: draftId.current });
      draftId.current = null;
    }
  }, [draft, boardId]);

  const sendCursor = (p: { x: number; y: number } | null) => {
    if (!boardId) return;
    const now = performance.now();
    if (p && now - lastCursor.current < 40) return;
    lastCursor.current = now;
    socket.emit("cursor:move", { boardId, x: p?.x ?? null, y: p?.y ?? null });
  };

  const sendMovePreview = (el: CanvasElement) => {
    if (!boardId) return;
    const now = performance.now();
    if (now - lastMove.current < 40) return;
    lastMove.current = now;
    socket.emit("draft:update", { boardId, element: el });
  };

  const endMovePreview = (id: string) => {
    if (!boardId) return;
    socket.emit("draft:end", { boardId, elementId: id });
  };

  return { cursors: Object.values(cursors), drafts: Object.values(drafts), sendCursor, sendMovePreview, endMovePreview };
}