import { cn } from "../../lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="text-xl font-bold tracking-tighter text-primary">//.</span>
      <span className="font-hand pt-0.5 text-3xl leading-none">TS7</span>
    </div>
  );
}