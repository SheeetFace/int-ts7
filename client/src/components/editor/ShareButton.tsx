import { Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";

export function ShareButton() {
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <Button
      variant="outline"
      onClick={share}
      className="h-11 gap-2 rounded-t-none rounded-b-2xl border-t-0 bg-card px-4 backdrop-blur"
    >
      <Link2 className="size-4 text-primary" />
      <span className="hidden text-primary sm:inline">Share</span>
    </Button>
  );
}
