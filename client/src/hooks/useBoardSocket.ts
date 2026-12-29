import { useEffect, useState } from "react";
import { toast } from "sonner";
import { socket, connectSocket } from "../lib/socket";
import { useBoardsStore } from "../stores/boardsStore";
import type { CanvasElement } from "../types/canvas";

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

    const join = () => socket.emit("board:join", boardId);
    const onAdded = ({ boardId: bid, element }: { boardId: string; element: CanvasElement }) => {
      if (bid === boardId) useBoardsStore.getState().applyRemoteAdd(bid, element);
    };
    const onRemoved = ({ boardId: bid, id }: { boardId: string; id: string }) => {
      if (bid === boardId) useBoardsStore.getState().applyRemoteRemove(bid, id);
    };
    const onPresence = (users: OnlineUser[]) => setOnline(users);
    const onError = () => {
      toast.error("Sync problem — reloading board");
      useBoardsStore.getState().resync();
    };

    socket.on("connect", join);
    socket.on("element:added", onAdded);
    socket.on("element:removed", onRemoved);
    socket.on("presence", onPresence);
    socket.on("sync:error", onError);
    if (socket.connected) join();

    return () => {
      socket.off("connect", join);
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