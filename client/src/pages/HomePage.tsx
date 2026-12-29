import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useBoardsStore } from "../stores/boardsStore";
import type { Board } from "../types/canvas";
import { Header } from "../components/layout/Header";
import { BoardCard } from "../components/boards/BoardCard";
import { BoardsToolbar, type Sort } from "../components/boards/BoardsToolbar";
import { BoardsEmptyState } from "../components/boards/BoardsEmptyState";
import { BoardNameDialog } from "../components/boards/BoardNameDialog";

export default function HomePage() {
  const navigate = useNavigate();
  const boards = useBoardsStore((s) => s.boards);
  const createBoard = useBoardsStore((s) => s.createBoard);
  const renameBoard = useBoardsStore((s) => s.renameBoard);
  const deleteBoard = useBoardsStore((s) => s.deleteBoard);
  const restoreBoard = useBoardsStore((s) => s.restoreBoard);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("created");
  const [renameTarget, setRenameTarget] = useState<Board | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? boards.filter((b) => b.name.toLowerCase().includes(q)) : [...boards];
    list.sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.createdAt - a.createdAt));
    return list;
  }, [boards, query, sort]);

  const handleDelete = (board: Board) => {
    const index = boards.findIndex((b) => b.id === board.id);
    deleteBoard(board.id);
    toast("Board deleted", {
      description: `“${board.name}”`,
      action: { label: "Undo", onClick: () => restoreBoard(board, index) },
    });
  };

  return (
    <div className="min-h-dvh bg-background pb-12">
      <Header />

      <main className="mx-auto max-w-5xl rounded-t-none rounded-b-2xl border-x border-b border-border bg-card/30 px-6 pt-24 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Your boards</h1>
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

        {visible.length === 0 ? (
          <BoardsEmptyState query={query} onClear={() => setQuery("")} onCreate={createBoard} />
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                onOpen={() => navigate(`/b/${board.id}`)}
                onRename={() => setRenameTarget(board)}
                onDelete={() => handleDelete(board)}
              />
            ))}
          </div>
        )}
      </main>

      <BoardNameDialog
        open={!!renameTarget}
        onOpenChange={(o) => !o && setRenameTarget(null)}
        title="Rename board"
        submitLabel="Save"
        initialName={renameTarget?.name}
        onSubmit={(name) => renameTarget && renameBoard(renameTarget.id, name)}
      />
    </div>
  );
}
