import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  submitLabel: string;
  initialName?: string;
  onSubmit: (name: string) => void;
}

export function BoardNameDialog({
  open,
  onOpenChange,
  title,
  submitLabel,
  initialName = "",
  onSubmit,
}: Props) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--primary) 6%, transparent) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
        className="!top-0 !left-1/2 !-translate-x-1/2 !translate-y-0 w-full max-w-2xl rounded-t-none rounded-b-2xl border-t-0 !bg-card/90 px-0 pt-9 pb-20 shadow-2xl backdrop-blur-md"
      >
        <DialogHeader className="px-8 text-left">
          <DialogTitle className="flex items-center gap-2.5 text-4xl font-normal tracking-wide text-primary">
            <span className="text-2xl leading-none">⸎</span>
            <span >{title}</span>
          </DialogTitle>
        </DialogHeader>

        <form
          className="mt-6 flex items-center justify-between gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            const v = name.trim();
            if (!v) return;
            onSubmit(v);
            onOpenChange(false);
          }}
        >
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Give your canvas a name..."
            maxLength={60}
            className="h-12 text-primary min-w-0 flex-1 rounded-l-none rounded-r-md border-l-0 !bg-background px-6 text-base shadow-none outline-none focus-visible:border-primary/60 focus-visible:ring-0"
          />
          <Button
            type="submit"
            disabled={!name.trim()}
            className="h-12 shrink-0 rounded-l-md rounded-r-none px-7 text-sm font-medium"
          >
            {submitLabel}
          </Button>
        </form>

        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          className="absolute bottom-0 left-1/2 h-10 -translate-x-1/2 rounded-t-md rounded-b-none border-b-0 !bg-card px-8 text-sm text-muted-foreground hover:!bg-accent hover:text-foreground"
        >
          Cancel
        </Button>
      </DialogContent>
    </Dialog>
  );
}
