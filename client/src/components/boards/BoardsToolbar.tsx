import { useState } from "react";
import { ArrowUpDown, Plus, Search, X } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Menu, MenuItem, MenuLabel } from "../ui/menu";
import { BoardNameDialog } from "./BoardNameDialog";

export type Sort = "created" | "name";
const SORT_LABELS: Record<Sort, string> = { created: "Newest", name: "Name A–Z" };

interface Props {
  query: string;
  onQuery: (q: string) => void;
  sort: Sort;
  onSort: (s: Sort) => void;
  onCreate: (name: string) => void;
}

export function BoardsToolbar({ query, onQuery, sort, onSort, onCreate }: Props) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <div className="-mx-6 mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center sm:max-w-md">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Search boards…"
              className="rounded-none border-l-0 pr-8 pl-9 focus-visible:z-10"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 z-10 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <Menu
            align="end"
            trigger={
              <Button
                variant="outline"
                className="-ml-px gap-2 rounded-l-none rounded-r-md text-muted-foreground hover:text-foreground focus-visible:z-10"
              >
                <ArrowUpDown className="size-4" /> {SORT_LABELS[sort]}
              </Button>
            }
          >
            <MenuLabel>Sort by</MenuLabel>
            {(Object.keys(SORT_LABELS) as Sort[]).map((s) => (
              <MenuItem key={s} onSelect={() => onSort(s)}>
                {SORT_LABELS[s]}
              </MenuItem>
            ))}
          </Menu>
        </div>

        <Button
          onClick={() => setCreateOpen(true)}
          className="ml-auto gap-2 rounded-l-md rounded-r-none px-4"
        >
          <Plus /> New board
        </Button>
      </div>

      <BoardNameDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="New board"
        submitLabel="Create board"
        onSubmit={onCreate}
      />
    </>
  );
}
