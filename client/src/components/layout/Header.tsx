import { Logo } from "./Logo";
import { UserMenu } from "./UserMenu";

export function Header() {
  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur">
      <div className="flex h-16 w-full items-start justify-between pl-6">
        <div className="flex h-full items-center">
          <Logo />
        </div>
        <UserMenu />
      </div>
    </header>
  );
}
