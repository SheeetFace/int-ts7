import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useBoardsStore } from "../stores/boardsStore";
import type { Board } from "../types/canvas";
import { Header } from "../components/layout/Header";
import { BoardsToolbar, type Sort } from "../components/boards/BoardsToolbar";
import { BoardNameDialog } from "../components/boards/BoardNameDialog";
import { BoardsGrid } from "../components/boards/BoardsGrid";
import { CANVAS_BG, GRID_DOT, GRID_SIZE } from "../lib/constants";

export default function HomePage() {
  const navigate = useNavigate();
  const boards = useBoardsStore((s) => s.boards);
  const status = useBoardsStore((s) => s.status);
  const loadBoards = useBoardsStore((s) => s.loadBoards);
  const createBoard = useBoardsStore((s) => s.createBoard);
  const renameBoard = useBoardsStore((s) => s.renameBoard);
  const deleteBoard = useBoardsStore((s) => s.deleteBoard);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("created");
  const [renameTarget, setRenameTarget] = useState<Board | null>(null);

  useEffect(() => {
    const s = useBoardsStore.getState();
    if (s.status === "ready") s.refreshBoards();
    else s.loadBoards();
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? boards.filter((b) => b.name.toLowerCase().includes(q)) : [...boards];
    list.sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.createdAt - a.createdAt));
    return list;
  }, [boards, query, sort]);

  const handleDelete = (board: Board) => {
    deleteBoard(board.id);
    toast("Board deleted", { description: `“${board.name}”` });
  };

  const loading = status === "idle" || status === "loading";

  return (
    <div className="min-h-dvh bg-background pb-12"
      style={{
        backgroundColor: CANVAS_BG,
        backgroundImage: `radial-gradient(${GRID_DOT} 1px, transparent 1px)`,
        backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
      }}>
      <Header />

      <main className="mx-auto max-w-5xl rounded-t-none rounded-b-2xl border-x border-b border-border bg-card/60 px-6 pt-24 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-primary">Boards</h1>
            <p className="mt-1 text-sm text-muted-foreground">Pick up or start a new canvas.</p>
          </div>

          <span className="text-xs text-muted-foreground">
            {visible.length} {visible.length === 1 ? "board" : "boards"}
          </span>
        </div>

        <BoardsToolbar
          query={query}
          onQuery={setQuery}
          sort={sort}
          onSort={setSort}
          onCreate={createBoard}
        />

        <BoardsGrid
          boards={visible}
          loading={loading}
          error={status === "error"}
          query={query}
          onRetry={loadBoards}
          onClearQuery={() => setQuery("")}
          onCreate={createBoard}
          onOpen={(id) => navigate(`/b/${id}`)}
          onRename={setRenameTarget}
          onDelete={handleDelete}
        />

      </main>

      <BoardNameDialog
        open={!!renameTarget}
        onOpenChange={(o) => !o && setRenameTarget(null)}
        title="Rename board"
        submitLabel="Save"
        initialName={renameTarget?.name}
        onSubmit={(name) => {
          if (renameTarget) renameBoard(renameTarget.id, name);
        }}
      />
    </div>
  );
}