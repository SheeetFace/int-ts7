import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      theme="dark"
      toastOptions={{
        style: { background: "var(--popover)", border: "1px solid var(--border)", color: "var(--foreground)" },
        actionButtonStyle: { background: "var(--primary)", color: "var(--primary-foreground)" },
      }}
    />
  );
}