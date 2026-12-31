import { useState } from "react";
import { ChevronUp,Type, Circle, Eraser, Hand, MousePointer2, Pencil, Plus, Redo2, Slash, Square, Undo2 } from "lucide-react";
import { useViewStore, type Tool } from "../../stores/viewStore";
import { STROKE_COLORS } from "../../lib/constants";
import type { UndoRedo } from "../../hooks/useUndoRedo";
import { ExportButton } from "./ExportButton";
import { Button } from "../ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";

const TOOLS: { tool: Tool; icon: typeof Hand; label: string }[] = [
  { tool: "select", icon: MousePointer2, label: "Select & move" },
  { tool: "text", icon: Type, label: "Text" },
  { tool: "rect", icon: Square, label: "Rectangle" },
  { tool: "ellipse", icon: Circle, label: "Ellipse" },
  { tool: "line", icon: Slash, label: "Line" },
  { tool: "pen", icon: Pencil, label: "Pencil" },
  { tool: "eraser", icon: Eraser, label: "Eraser" },
];

export function ToolBar({ undoRedo }: { undoRedo: UndoRedo }) {
  const tool = useViewStore((s) => s.tool);
  const setTool = useViewStore((s) => s.setTool);
  const strokeColor = useViewStore((s) => s.strokeColor);
  const setStrokeColor = useViewStore((s) => s.setStrokeColor);
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="fixed text-primary top-0 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center">
      <Collapsible
        defaultOpen
        onOpenChange={(open) => {
          if (!open) setPaletteOpen(false);
        }}
        className="group flex flex-col items-center rounded-t-none rounded-b-md border border-t-0 border-border bg-card/60 backdrop-blur-md"
      >
        <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0">
          <div className="flex max-w-[calc(100vw-1rem)] items-center gap-1 overflow-x-auto p-1 pb-0.5">
            <Button
              size="icon"
              className="shrink-0"
              variant={tool === "hand" ? "secondary" : "ghost"}
              title="Hand — pan"
              onClick={() => setTool("hand")}
            >
              <Hand />
            </Button>

            <div className="mx-0.5 h-5 w-px shrink-0 bg-border" />

            {TOOLS.map(({ tool: t, icon: Icon, label }) => (
              <Button
                key={t}
                size="icon"
                className="shrink-0"
                variant={tool === t ? "secondary" : "ghost"}
                title={label}
                onClick={() => setTool(t)}
              >
                <Icon />
              </Button>
            ))}

            <div className="mx-0.5 h-5 w-px shrink-0 bg-border" />

            <Button
              size="icon"
              className="shrink-0"
              variant={paletteOpen ? "secondary" : "ghost"}
              title="Stroke color"
              onClick={() => setPaletteOpen((o) => !o)}
            >
              <span
                className="size-4 rounded-full border border-white/25 transition-transform hover:scale-110"
                style={{ backgroundColor: strokeColor }}
              />
            </Button>

            <div className="mx-0.5 h-5 w-px shrink-0 bg-border" />

            <Button
              type="button"
              size="icon"
              className="shrink-0"
              variant="ghost"
              title={undoRedo.canUndo ? `Undo: ${undoRedo.undoTitle} (Ctrl+Z)` : "Nothing to undo"}
              disabled={!undoRedo.canUndo || undoRedo.busy}
              onClick={undoRedo.onUndo}
            >
              <Undo2 />
            </Button>
            <Button
              type="button"
              size="icon"
              className="shrink-0"
              variant="ghost"
              title={undoRedo.canRedo ? `Redo: ${undoRedo.redoTitle} (Ctrl+Shift+Z)` : "Nothing to redo"}
              disabled={!undoRedo.canRedo || undoRedo.busy}
              onClick={undoRedo.onRedo}
            >
              <Redo2 />
            </Button>

            <div className="mx-0.5 h-5 w-px shrink-0 bg-border" />

            <ExportButton />
          </div>
        </CollapsibleContent>

        <CollapsibleTrigger
          title="Collapse / expand tools"
          className="flex h-5 w-full min-w-24 items-center justify-center rounded-b-md px-6 text-muted-foreground transition-all hover:bg-accent/50 hover:text-primary"
        >
          <ChevronUp className="size-4 transition-transform duration-200 group-data-closed:rotate-180" />
        </CollapsibleTrigger>
      </Collapsible>

      {paletteOpen && (
        <div className="anim-menu-in -mt-px flex items-center gap-1.5 rounded-t-none rounded-b-md border border-t-0 border-border bg-card/60 px-2.5 py-2 backdrop-blur-md">
          {STROKE_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => {
                setStrokeColor(color);
                setPaletteOpen(false);
              }}
              title={color}
              className={`size-5 rounded-full border transition-transform hover:scale-110 ${strokeColor === color
                ? "scale-110 border-foreground ring-2 ring-primary/40"
                : "border-white/15"
                }`}
              style={{ backgroundColor: color }}
            />
          ))}

          <label
            title="Custom color"
            className="grid size-5 cursor-pointer place-items-center rounded-full border border-dashed border-muted-foreground text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            <Plus className="size-3" />
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
              className="sr-only"
            />
          </label>
        </div>
      )}
    </div>
  );
}