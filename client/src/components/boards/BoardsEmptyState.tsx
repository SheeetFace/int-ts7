import { useState } from "react";
import { Plus, SearchX } from "lucide-react";
import { Button } from "../ui/button";
import { BoardNameDialog } from "./BoardNameDialog";

interface Props {
  query: string;
  onClear: () => void;
  onCreate: (name: string) => void;
}

export function BoardsEmptyState({ query, onClear, onCreate }: Props) {
  const [createOpen, setCreateOpen] = useState(false);

  if (query.trim()) {
    return (
      <div className="relative mt-6 flex flex-col items-center gap-2 rounded-none rounded-tl-2xl rounded-br-2xl border border-dashed border-border bg-card/20 pt-20 pb-24 text-center">
        <SearchX className="size-8 text-muted-foreground" />
        <p className="font-medium">No matching boards</p>
        <p className="text-sm text-muted-foreground">Nothing matched “{query}”.</p>
        <Button
          variant="outline"
          onClick={onClear}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-md rounded-b-none border-b-0 px-5"
        >
          Clear search
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="relative mt-6 flex flex-col items-center gap-3 rounded-none rounded-tl-2xl rounded-br-2xl border border-dashed border-border bg-card/20 pt-24 pb-28 text-center">
        <p className="font-hand text-4xl">Too clean in here</p>
        <p className="text-sm text-muted-foreground">Time to throw some shapes on a board.</p>
        <Button
          onClick={() => setCreateOpen(true)}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 gap-2 rounded-t-md rounded-b-none px-5"
        >
          <Plus /> Create board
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
