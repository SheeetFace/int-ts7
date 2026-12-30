import { useState } from "react";
import { ScrollText } from "lucide-react";
import { Button } from "../ui/button";
import { HistoryPanel } from "./HistoryPanel";

export function HistoryDrawer({ boardId }: { boardId: string }) {
  const [open, setOpen] = useState(false);

  if (open) {
    return <HistoryPanel boardId={boardId} onClose={() => setOpen(false)} />;
  }

  return (
    <Button
      variant="outline"
      size="icon"
      title="Activity log"
      onClick={() => setOpen(true)}
      className="fixed top-1/2 right-0 z-20 h-11 w-9 -translate-y-1/2 rounded-l-xl rounded-r-none border-r-0 !bg-card/60 text-muted-foreground backdrop-blur-md transition-all hover:w-10 hover:text-primary"
    >
      <ScrollText className="size-4" />
    </Button>
  );
}
