import { useNavigate } from "react-router";
import { Logo } from "../layout/Logo";
import { Button } from "../ui/button";

export function BoardNotFound() {
  const navigate = useNavigate();

  return (
    <div className="grid h-dvh place-items-center bg-background">
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <Logo />
        <p className="font-hand text-4xl">This board is off</p>
        <p className="text-sm text-muted-foreground">
          It may have been deleted, or the link is wrong.
        </p>
        <Button className="mt-2" onClick={() => navigate("/")}>
          Back to boards
        </Button>
      </div>
    </div>
  );
}
