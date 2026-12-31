import { useEffect, useState } from "react";
import { toast } from "sonner";
import { socket, connectSocket } from "../lib/socket";
import { useBoardsStore } from "../stores/boardsStore";
import type { Board, CanvasElement } from "../types/canvas";

export interface OnlineUser {
  id: string;
  clientId: string;
  nickname: string;
  color: string;
}

export function useBoardSocket(boardId: string | undefined) {
  const [online, setOnline] = useState<OnlineUser[]>([]);

  useEffect(() => {
    if (!boardId) return;
    connectSocket();
    let buffering = true;
    let buffer: Array<() => void> = [];
    const run = (fn: () => void) => (buffering ? buffer.push(fn) : fn());

    const join = () => {
      buffering = true;
      buffer = [];
      socket.emit("board:join", boardId);
    };
    const onSnapshot = (board: Board) => {
      if (board.id !== boardId) return;
      useBoardsStore.getState().applySnapshot(board);
      buffering = false;
      for (const fn of buffer) fn();
      buffer = [];
    };
    const onMissing = ({ boardId: bid }: { boardId: string }) => {
      if (bid === boardId) useBoardsStore.getState().dropBoard(bid);
    };
    const onAdded = ({ boardId: bid, element }: { boardId: string; element: CanvasElement }) => {
      if (bid === boardId) run(() => useBoardsStore.getState().applyRemoteAdd(bid, element));
    };
    const onRemoved = ({ boardId: bid, id }: { boardId: string; id: string }) => {
      if (bid === boardId) run(() => useBoardsStore.getState().applyRemoteRemove(bid, id));
    };
    const onPresence = (users: OnlineUser[]) => setOnline(users);
    const onError = () => {
      toast.error("Sync problem — reloading board");
      useBoardsStore.getState().resync();
    };

    socket.on("connect", join);
    socket.on("board:snapshot", onSnapshot);
    socket.on("board:missing", onMissing);
    socket.on("element:added", onAdded);
    socket.on("element:removed", onRemoved);
    socket.on("presence", onPresence);
    socket.on("sync:error", onError);
    if (socket.connected) join();

    return () => {
      socket.off("connect", join);
      socket.off("board:snapshot", onSnapshot);
      socket.off("board:missing", onMissing);
      socket.off("element:added", onAdded);
      socket.off("element:removed", onRemoved);
      socket.off("presence", onPresence);
      socket.off("sync:error", onError);
      socket.disconnect();
      setOnline([]);
    };
  }, [boardId]);

  return { online };
}