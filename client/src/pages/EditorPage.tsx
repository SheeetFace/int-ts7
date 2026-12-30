import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useBoardsStore } from "../stores/boardsStore";
import { useViewStore } from "../stores/viewStore";
import { useUndoRedo } from "../hooks/useUndoRedo";
import { useBoardSocket } from "../hooks/useBoardSocket";
import { Header } from "../components/layout/Header";
import { Logo } from "../components/layout/Logo";
import { CanvasStage } from "../components/canvas/CanvasStage";
import { ZoomControls } from "../components/editor/ZoomControls";
import { ShareButton } from "../components/editor/ShareButton";
import { PresenceAvatars } from "../components/editor/PresenceAvatars";
import { BoardNotFound } from "../components/boards/BoardNotFound";
import { BoardLoader } from "../components/boards/BoardLoader";
import { Button } from "../components/ui/button";
import { HistoryDrawer } from "../components/editor/HistoryDrawer";

export default function EditorPage() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const board = useBoardsStore((s) => s.boards.find((b) => b.id === boardId));
  const status = useBoardsStore((s) => s.status);
  const loadBoards = useBoardsStore((s) => s.loadBoards);
  const addElement = useBoardsStore((s) => s.addElement);
  const removeElement = useBoardsStore((s) => s.removeElement);
  const width = useViewStore((s) => s.width);
  const fitToContent = useViewStore((s) => s.fitToContent);
  const fittedRef = useRef<string | null>(null);

  const [minDelay, setMinDelay] = useState(true);
  const moveElement = useBoardsStore((s) => s.moveElement);

  const undoRedo = useUndoRedo(boardId);
  const { online } = useBoardSocket(boardId);
  const elements = board?.pages[0]?.elements ?? [];
  const isLoading = status === "idle" || status === "loading" || minDelay;

  useEffect(() => { loadBoards() }, [loadBoards]);

  useEffect(() => {
    const timer = setTimeout(() => setMinDelay(false), 400);
    return () => clearTimeout(timer);
  }, [boardId]);

  useLayoutEffect(() => {
    if (!board || width === 0 || fittedRef.current === board.id) return;
    fittedRef.current = board.id;
    fitToContent();
  }, [board, width, fitToContent]);

  if (!isLoading && !board) return <BoardNotFound />;

  return (
    <>
      <BoardLoader isLoading={isLoading} />

      {board && (
        <div onDragStart={(e) => e.preventDefault()} className="flex h-dvh flex-col bg-background">
          <Header
            left={
              <>
                <Button variant="ghost" size="icon" title="All boards" onClick={() => navigate("/")}>
                  <ArrowLeft />
                </Button>
                <Logo className="hidden sm:flex" />
                <span className="max-w-[240px] truncate text-sm font-medium">{board.name}</span>
              </>
            }
            right={
              <div className="flex items-center gap-3">
                <PresenceAvatars users={online} />
                <ShareButton />
              </div>
            }
          />

          <HistoryDrawer boardId={boardId!} />

          <main className="relative min-h-0 flex-1">
            <CanvasStage
              boardId={boardId!}
              elements={elements}
              onCreate={(el) => addElement(boardId!, el)}
              onErase={(id) => removeElement(boardId!, id)}
              onMove={(el) => moveElement(boardId!, el)}
              undoRedo={undoRedo}
            />
            <ZoomControls onFit={fitToContent} />
          </main>
        </div>
      )}
    </>
  );
}