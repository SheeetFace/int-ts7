import { CANVAS_BG, GRID_DOT, GRID_SIZE } from "../../lib/constants";
import { cn } from "../../lib/utils";

export function BoardLoader({ isLoading }: { isLoading: boolean }) {
  return (
    <div
      aria-hidden={!isLoading}
      style={{
        backgroundColor: CANVAS_BG,
        backgroundImage: `radial-gradient(${GRID_DOT} 1px, transparent 1px)`,
        backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
      }}
      className={cn(
        "fixed inset-0 z-50 grid place-items-center transition-opacity duration-500 ease-out",
        isLoading ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="animate-spin text-3xl leading-none text-primary [animation-duration:3s]">
          ⸎
        </span>
        <p className="font-hand text-2xl text-muted-foreground">
          Preparing canvas...
        </p>
      </div>
    </div>
  );
}
