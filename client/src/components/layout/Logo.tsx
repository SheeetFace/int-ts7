import { cn } from "../../lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    // <div className={cn("flex items-center gap-2 select-none", className)}>
      <span className="animate-[logo-intro_4s_ease-in-out_forwards] text-2xl leading-none">
        ⸎
      </span>
    // </div>
  );
}
