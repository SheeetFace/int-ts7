import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useSessionStore } from "../stores/sessionStore";
import { CANVAS_BG, GRID_DOT, GRID_SIZE } from "../lib/constants";
import { Logo } from "../components/layout/Logo";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

export default function LoginPage({ edit }: { edit: boolean }) {
  const navigate = useNavigate();
  const signIn = useSessionStore((s) => s.signIn);
  const [name, setName] = useState(() => (edit ? useSessionStore.getState().nickname ?? "" : ""));
  const [error, setError] = useState(false);

  const submit = () => {
    const v = name.trim();
    if (!v) return setError(true);
    signIn(v);
    navigate("/", { replace: true });
  };

  return (
    <div
      style={{
        backgroundColor: CANVAS_BG,
        backgroundImage: `radial-gradient(${GRID_DOT} 1px, transparent 1px)`,
        backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
      }}
      className="grid min-h-dvh place-items-center px-6 py-12"
    >
      <main
        className={`anim-fade-up relative w-full max-w-lg rounded-none rounded-tl-2xl rounded-br-2xl border border-border bg-card/60 pt-10 shadow-2xl backdrop-blur-md ${
          edit ? "pb-16" : "pb-10"
        }`}
      >
        <div className="px-8 text-center">
          <Logo className="justify-center" />
          <p className="mt-3 text-sm text-muted-foreground">
            {edit ? "Pick a new name." : "What should we call you?"}
          </p>
        </div>

        <form
          className="mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <Input
              id="nickname"
              autoFocus
              value={name}
              maxLength={24}
              placeholder="Nickname..."
              aria-invalid={error}
              onChange={(e) => {
                setName(e.target.value);
                setError(false);
              }}
              className="h-12 text-primary min-w-0 flex-1 rounded-l-none rounded-r-md border-l-0 !bg-background px-6 text-base shadow-none outline-none focus:outline-none focus-visible:border-input focus-visible:ring-0"
            />

            <Button
              type="submit"
              className="h-12 shrink-0 gap-2 rounded-l-md rounded-r-none px-6 text-sm font-medium"
            >
              {edit ? "Save" : "Start"} <ArrowRight className="size-4" />
            </Button>
          </div>

          {error && (
            <p className="mt-2 px-6 text-xs text-destructive">
              Enter a nickname
            </p>
          )}
        </form>

        {edit && (
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/")}
            className="absolute bottom-0 left-1/2 h-9 -translate-x-1/2 rounded-t-md rounded-b-none border-b-0 !bg-card px-7 text-xs text-muted-foreground hover:!bg-accent hover:text-foreground"
          >
            Cancel
          </Button>
        )}
      </main>
    </div>
  );
}
