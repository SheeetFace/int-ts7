import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useSessionStore } from "../stores/sessionStore";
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
    <div className="grid min-h-dvh place-items-center bg-background bg-[radial-gradient(70%_50%_at_50%_0%,rgba(214,185,149,0.07),transparent)] px-6 py-12">
      <main className="anim-fade-up w-full max-w-sm">
        <Logo className="justify-center" />
        <h1 className="mt-8 text-center font-hand text-5xl">
          {edit ? "Tune your identity" : "Draw together."}
        </h1>

        <form
          className="mt-8 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="space-y-2">
            <label htmlFor="nickname" className="text-sm font-medium">Nickname</label>
            <Input
              id="nickname"
              autoFocus
              value={name}
              maxLength={24}
              placeholder="nick name"
              aria-invalid={error}
              onChange={(e) => {
                setName(e.target.value);
                setError(false);
              }}
            />
            {error && <p role="alert" className="text-xs text-destructive">Pick a nickname first</p>}
          </div>

          <Button type="submit" className="h-11 w-full text-base">
            {edit ? "Save changes" : "Start drawing"} <ArrowRight />
          </Button>
          {edit && (
            <Button type="button" variant="ghost" className="w-full" onClick={() => navigate("/")}>
              Cancel
            </Button>
          )}
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Welcom to TS7 //.
        </p>
      </main>
    </div>
  );
}