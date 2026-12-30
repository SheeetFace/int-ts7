import { useEffect, useState } from "react";
import { Eraser, Move, Plus, Redo2, Undo2, X, type LucideIcon } from "lucide-react";
import { socket } from "../../lib/socket";
import { api } from "../../lib/api";
import { timeAgo } from "../../lib/format";
import { Button } from "../ui/button";

interface BoardAction {
  id: string;
  nickname: string;
  type: string;
  title: string;
  createdAt: number;
}

const ICONS: Record<string, LucideIcon> = {
  add: Plus,
  move: Move,
  erase: Eraser,
  undo: Undo2,
  redo: Redo2,
};

export function HistoryPanel({ boardId, onClose }: { boardId: string; onClose: () => void }) {
  const [actions, setActions] = useState<BoardAction[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setStatus("loading");
    api
      .get<BoardAction[]>(`/boards/${boardId}/actions`)
      .then((a) => {
        setActions(a);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));

    const onLogged = ({ boardId: bid, action }: { boardId: string; action: BoardAction }) => {
      if (bid === boardId) setActions((a) => [action, ...a].slice(0, 100));
    };
    socket.on("action:logged", onLogged);
    return () => {
      socket.off("action:logged", onLogged);
    };
  }, [boardId, tick]);

  return (
    <aside className="fixed top-14 bottom-14 right-0 z-20 flex w-[200px] flex-col rounded-l-2xl rounded-r-none border border-r-0 border-border bg-card/10 text-primary backdrop-blur-md">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border px-3">
        <div className="flex items-center gap-1.5">
          <h2 className="text-xs font-medium tracking-wider">
            HISTORY
          </h2>
        </div>
        <Button variant="ghost" size="icon" className="size-6 rounded-md" title="Close" onClick={onClose}>
          <X className="size-3.5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {status === "loading" ? (
          <div className="flex h-full items-center justify-center">
            <span className="animate-spin text-2xl leading-none text-primary [animation-duration:3s]">
              ⸎
            </span>
          </div>
        ) : status === "error" ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <p className="text-xs text-muted-foreground">Couldn't load history.</p>
            <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)}>
              Retry
            </Button>
          </div>
        ) : actions.length === 0 ? (
          <p className="py-10 text-center font-hand text-lg text-muted-foreground">No strokes yet</p>
        ) : (
          <div className="space-y-3 pl-4">
            {actions.map((a) => {
              const Icon = ICONS[a.type] ?? Plus;
              const isDanger = a.type === "erase" || a.type === "undo";

              return (
                <div key={a.id} className="relative">
                  <span
                    className={`absolute top-0.5 -left-4 grid size-3 place-items-center ${
                      isDanger ? "text-destructive" : "text-primary"
                    }`}
                  >
                    <Icon className="size-2.5" />
                  </span>

                  <div className="flex items-baseline justify-between gap-1.5">
                    <p className="truncate text-xs font-medium">{a.nickname}</p>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground/70">
                      {timeAgo(a.createdAt)}
                    </span>
                  </div>

                  <p className="truncate text-[11px] text-muted-foreground">{a.title}</p>
                </div>
              );
            })}
          </div>

        )}
      </div>
    </aside>
  );
}
