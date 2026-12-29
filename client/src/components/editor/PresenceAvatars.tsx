import type { OnlineUser } from "../../hooks/useBoardSocket";
import { ON_ACCENT } from "../../lib/constants";

export function PresenceAvatars({ users }: { users: OnlineUser[] }) {
  if (users.length === 0) return null;

  return (
    <div className="flex h-11 items-center rounded-t-none rounded-b-2xl border border-t-0 border-border bg-card/60 px-2.5 backdrop-blur-md">
      <div className="flex items-center -space-x-2">
        {users.slice(0, 5).map((u) => (
          <span
            key={u.id}
            title={u.nickname}
            className="grid size-7 place-items-center rounded-full border-2 border-card text-xs font-bold transition-transform hover:z-10 hover:scale-110"
            style={{ background: u.color, color: ON_ACCENT }}
          >
            {u.nickname.charAt(0).toUpperCase()}
          </span>
        ))}
        {users.length > 5 && (
          <span className="grid size-7 place-items-center rounded-full border-2 border-card bg-muted text-xs font-medium text-muted-foreground">
            +{users.length - 5}
          </span>
        )}
      </div>
    </div>
  );
}
