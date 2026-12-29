import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { UserMenu } from "./UserMenu";

interface HeaderProps {
  left?: ReactNode;
  right?: ReactNode;
}

export function Header({ left, right }: HeaderProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
      <div className="flex h-16 w-full items-start justify-between pl-6">
        <div className="pointer-events-auto flex h-full min-w-0 items-center gap-2">
          {left ?? <Logo />}
        </div>
        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          {right}
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
