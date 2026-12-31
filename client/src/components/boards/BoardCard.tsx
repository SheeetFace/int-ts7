import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { Board } from "../../types/canvas";
import { Button } from "../ui/button";
import { Menu, MenuItem, MenuSeparator } from "../ui/menu";

const TILES = [
  ["#D6B995", "#A69C90"],
  ["#8FAE7E", "#5FC4C0"],
  ["#6FA8DC", "#A78BDA"],
  ["#E2A857", "#E07A8B"],
];
const tile = (name: string) =>
  TILES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TILES.length];

interface Props {
  board: Board;
  onOpen: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export function BoardCard({ board, onOpen, onRename, onDelete }: Props) {
  const [c1, c2] = tile(board.name);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      style={{
        backgroundImage: `radial-gradient(${c1}22 1px, transparent 1px), linear-gradient(135deg, ${c1}18, ${c2}28)`,
        backgroundSize: "16px 16px, 100% 100%",
      }}
      className="group relative grid h-36 cursor-pointer place-items-center overflow-hidden rounded-none rounded-tr-2xl rounded-bl-2xl border border-border bg-card transition duration-200 hover:border-primary/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className="font-hand text-5xl transition-transform duration-300 group-hover:scale-110"
        style={{ color: c1 }}
      >
        {board.name.charAt(0).toUpperCase()}
      </span>

      <div
        className="absolute top-0 right-0 opacity-100 md:opacity-0 md:transition md:group-hover:opacity-100 md:group-focus-within:opacity-100"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <Menu
          className="rounded-r-none rounded-l-xl border-r-0 bg-card/90 pr-0 backdrop-blur-md"
          trigger={
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-none rounded-bl-xl border-b border-l border-border bg-card/80 backdrop-blur-md hover:bg-card"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          }
        >
          <MenuItem className="!rounded-l-md !rounded-r-none" onSelect={onRename}>
            <Pencil className="size-4" /> Rename
          </MenuItem>
          <MenuItem danger className="!rounded-l-md !rounded-r-none" onSelect={onDelete}>
            <Trash2 className="size-4" /> Delete
          </MenuItem>
        </Menu>
      </div>

      <div className="absolute bottom-0 left-0 max-w-[85%] rounded-none rounded-tr-xl border-t border-r border-border bg-card/85 px-3.5 py-1.5 backdrop-blur-md">
        <h3 className="truncate text-primary text-sm font-medium">{board.name}</h3>
      </div>
    </article>
  );
}
