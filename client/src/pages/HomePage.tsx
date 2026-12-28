import { useNavigate } from "react-router";
import { ChevronDown, LogOut, Pencil } from "lucide-react";
import { useSessionStore } from "../stores/sessionStore";
import { ON_ACCENT } from "../lib/constants";
import { Logo } from "../components/layout/Logo";
import { Button } from "../components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";

export default function HomePage() {
  const navigate = useNavigate();
  const nickname = useSessionStore((s) => s.nickname)!;
  const color = useSessionStore((s) => s.color);
  const signOut = useSessionStore((s) => s.signOut);
  const initial = nickname.charAt(0).toUpperCase();

  return (
    <div className="relative flex min-h-dvh flex-col bg-background">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_70%_10%,rgba(214,185,149,0.06),transparent)]" />

      <header className="relative z-10 flex h-16 items-center justify-between border-b border-border px-6">
        <Logo />
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" className="gap-2 px-2">
              <span className="grid size-7 place-items-center rounded-full text-xs font-bold" style={{ background: color, color: ON_ACCENT }}>
                {initial}
              </span>
              <span className="max-w-[140px] truncate text-sm">{nickname}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="truncate">Signed in as {nickname}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate("/login?edit=1")}>
              <Pencil /> Change nickname
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={signOut} className="text-destructive focus:text-destructive">
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="relative z-10 grid flex-1 place-items-center px-6 py-12">
        
      </main>
    </div>
  );
}