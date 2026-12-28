import { useMemo, useState } from "react";
import { ArrowUpDown, MoreHorizontal, Pencil, Plus, Search, SearchX, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useBoardsStore, type Board } from "../stores/boardsStore";
import { timeAgo } from "../lib/format";
import { Header } from "../components/layout/Header";
import { BoardNameDialog } from "../components/boards/BoardNameDialog";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "../components/ui/menu";

const TILES = [
  ["#D6B995", "#A69C90"],
  ["#8FAE7E", "#5FC4C0"],
  ["#6FA8DC", "#A78BDA"],
  ["#E2A857", "#E07A8B"],
];
const tile = (name: string) => TILES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TILES.length];

export default function HomePage() {
  const boards = useBoardsStore((s) => s.boards);
  const createBoard = useBoardsStore((s) => s.createBoard);
  const renameBoard = useBoardsStore((s) => s.renameBoard);
  const deleteBoard = useBoardsStore((s) => s.deleteBoard);
  const restoreBoard = useBoardsStore((s) => s.restoreBoard);

  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Board | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? boards.filter((b) => b.name.toLowerCase().includes(q)) : [...boards];
    return list;
  }, [boards, query]);

  const handleDelete = (board: Board) => {
    const index = boards.findIndex((b) => b.id === board.id);
    deleteBoard(board.id);
    toast("Board deleted", {
      description: `“${board.name}”`,
      action: { label: "Undo", onClick: () => restoreBoard(board, index) },
    });
  };

  return (
    <div className="min-h-dvh bg-background">
      <Header />

      <main className="mx-auto max-w-5xl px-6 pb-16 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Boards</h1>
            <p className="mt-1 text-sm text-muted-foreground">Choos board or start a fresh canvas.</p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> New board
          </Button>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search boards…" className="pl-9 pr-8" />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <span className="ml-auto text-xs text-muted-foreground">
            {visible.length} {visible.length === 1 ? "board" : "boards"}
          </span>
        </div>

        {boards.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-24 text-center">
            <p className="font-hand text-4xl">A blank canvas awaits</p>
            <p className="text-sm text-muted-foreground">Every masterpiece starts with a single stroke.</p>
            <Button className="mt-2" onClick={() => setCreateOpen(true)}>
              <Plus /> Create your first board
            </Button>
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <SearchX className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No boards match “{query}”</p>
            <Button variant="ghost" onClick={() => setQuery("")}>Clear search</Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((board) => {
              const [c1, c2] = tile(board.name);
              return (
                <article
                  key={board.id}
                  className="group rounded-xl border border-border bg-card transition duration-200 hover:border-primary/40 hover:shadow-lg"
                >
                  <div
                    className="relative grid h-28 place-items-center rounded-t-xl"
                    style={{ background: `linear-gradient(135deg, ${c1}1f, ${c2}33)` }}
                  >
                    <span className="font-hand text-5xl" style={{ color: c1 }}>
                      {board.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="absolute right-2 top-2 opacity-100 md:opacity-0 md:transition md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                      <Menu
                        trigger={
                          <Button variant="ghost" size="icon" className="size-8 rounded-full bg-background/70 backdrop-blur hover:bg-background">
                            <MoreHorizontal />
                          </Button>
                        }
                      >
                        <MenuItem onSelect={() => setRenameTarget(board)}>
                          <Pencil className="size-4" /> Rename
                        </MenuItem>
                        <MenuSeparator />
                        <MenuItem danger onSelect={() => handleDelete(board)}>
                          <Trash2 className="size-4" /> Delete
                        </MenuItem>
                      </Menu>
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="truncate text-sm font-medium">{board.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">Edited {timeAgo(board.updatedAt)}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <BoardNameDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="New board"
        submitLabel="Create board"
        onSubmit={createBoard}
      />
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