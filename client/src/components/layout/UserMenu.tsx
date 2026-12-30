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
  className="w-[200px]  rounded-r-none rounded-l-2xl border-r-0 bg-card/90 pr-0 backdrop-blur"
  trigger={
    <Button
      variant="outline"
      className="h-11 w-[200px] justify-between gap-2 rounded-none rounded-bl-2xl border-t-0 border-r-0 bg-card/90 px-3 backdrop-blur"
    >

          <span className="flex min-w-0 items-center gap-2">
            <span
              className="grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold"
              style={{ background: color, color: ON_ACCENT }}
            >
              {nickname.charAt(0).toUpperCase()}
            </span>
            <span className="max-w-[110px] truncate text-sm text-primary">{nickname}</span>
          </span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
        </Button>
      }
    >
      <MenuLabel >Signed in as {nickname}</MenuLabel>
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