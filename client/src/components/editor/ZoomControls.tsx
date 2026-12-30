import { Maximize, Minus, Plus } from "lucide-react";
import { useViewStore } from "../../stores/viewStore";
import { MAX_SCALE, MIN_SCALE } from "../../lib/constants";
import { Button } from "../ui/button";

export function ZoomControls({ onFit }: { onFit: () => void }) {
  const scale = useViewStore((s) => s.scale);
  const width = useViewStore((s) => s.width);
  const height = useViewStore((s) => s.height);
  const zoomAt = useViewStore((s) => s.zoomAt);
  const setScaleAtCenter = useViewStore((s) => s.setScaleAtCenter);

  return (
    <div className="fixed text-primary right-0 bottom-0 z-30 flex h-11 w-[200px] items-center justify-between rounded-none rounded-tl-2xl border border-r-0 border-b-0 border-border  px-1.5 backdrop-blur">

      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-lg"
        title="Zoom out"
        disabled={scale <= MIN_SCALE}
        onClick={() => zoomAt(width / 2, height / 2, 1 / 1.25)}
      >
        <Minus />
      </Button>
      <Button
        variant="ghost"
        className="h-8 w-14 rounded-lg text-xs tabular-nums"
        title="Reset to 100%"
        onClick={() => setScaleAtCenter(1)}
      >
        {Math.round(scale * 100)}%
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-lg"
        title="Zoom in"
        disabled={scale >= MAX_SCALE}
        onClick={() => zoomAt(width / 2, height / 2, 1.25)}
      >
        <Plus />
      </Button>
      <div className="mx-0.5 h-5 w-px bg-border" />
      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-lg"
        title="Fit to content"
        onClick={onFit}
      >
        <Maximize />
      </Button>
    </div>
  );
}
