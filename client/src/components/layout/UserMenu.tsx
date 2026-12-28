import { useNavigate } from "react-router";
import { ChevronDown, LogOut, Pencil } from "lucide-react";
import { useSessionStore } from "../../stores/sessionStore";
import { ON_ACCENT } from "../../lib/constants";
import { Button } from "../ui/button";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "../ui/menu";

export function UserMenu() {
  const navigate = useNavigate();
  const nickname = useSessionStore((s) => s.nickname)!;
  const color = useSessionStore((s) => s.color);
  const signOut = useSessionStore((s) => s.signOut);

  return (
    <Menu
      className="rounded-r-none rounded-l-2xl border-r-0 pr-0"
      trigger={
        <Button
          variant="outline"
          className="h-12 gap-2 rounded-none rounded-bl-2xl border-t-0 border-r-0 bg-card/90 px-3"
        >
          <span
            className="grid size-7 place-items-center rounded-full text-xs font-bold"
            style={{ background: color, color: ON_ACCENT }}
          >
            {nickname.charAt(0).toUpperCase()}
          </span>
          <span className="max-w-[140px] truncate text-sm">{nickname}</span>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </Button>
      }
    >
      <MenuLabel>Signed in as {nickname}</MenuLabel>
      <MenuSeparator />
      <MenuItem
        className="!rounded-l-md !rounded-r-none"
        onSelect={() => navigate("/login?edit=1")}
      >
        <Pencil className="size-4" /> Change nickname
      </MenuItem>
      <MenuItem
        danger
        className="!rounded-l-md !rounded-r-none"
        onSelect={signOut}
      >
        <LogOut className="size-4" /> Sign out
      </MenuItem>
    </Menu>
  );
}