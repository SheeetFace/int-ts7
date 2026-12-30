import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      theme="dark"
      offset={0}
      mobileOffset={0}
      toastOptions={{
        style: {
          background: "color-mix(in srgb, var(--card) 30%, transparent)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid var(--border)",
          borderBottom: "none",
          borderRadius: "0.75rem 0.75rem 0 0",
          color: "var(--primary)",
          fontFamily: "inherit",
          justifyContent: "center",
          textAlign: "center",
        },
        actionButtonStyle: {
          background: "var(--primary)",
          color: "var(--primary-foreground)",
          borderRadius: "calc(var(--radius) - 4px)",
        },
      }}
    />
  );
}
