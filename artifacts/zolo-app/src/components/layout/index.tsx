import { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-black w-full max-w-md mx-auto relative shadow-[0_0_50px_rgba(0,0,0,0.5)] sm:border-x sm:border-border overflow-x-hidden">
      {children}
      <BottomNav />
    </div>
  );
}
