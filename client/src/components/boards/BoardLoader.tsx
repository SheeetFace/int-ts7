import { cn } from "../../lib/utils";

export function BoardLoader({ isLoading }: { isLoading: boolean }) {
  return (
    <div
      aria-hidden={!isLoading}
      className={cn(
        "fixed inset-0 z-50 grid place-items-center bg-background transition-opacity duration-500 ease-out",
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
