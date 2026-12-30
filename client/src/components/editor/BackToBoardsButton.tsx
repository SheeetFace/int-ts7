import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";

export function BackToBoardsButton() {
  const navigate = useNavigate();

  return (
    <div className="pointer-events-none fixed inset-y-0 left-0 z-20 flex items-center">
      <Button
        variant="outline"
        size="icon"
        title="All boards"
        onClick={() => navigate("/")}
        className="pointer-events-auto h-11 w-9 rounded-l-none rounded-r-xl border-l-0 !bg-card/60 text-muted-foreground backdrop-blur-md transition-[width,color] hover:w-10 hover:text-primary active:translate-y-0"
      >
        <ArrowLeft className="size-4" />
      </Button>
    </div>
  );
}
