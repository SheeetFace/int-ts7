import { cn } from "../../lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 select-none", className)}>
      <span className="animate-[logo-intro_4s_ease-in-out_forwards] text-2xl leading-none">
        ⸎
      </span>
      <span className="font-hand pt-0.5 text-3xl leading-none tracking-wide">
        TS7
      </span>
    </div>
  );
}
