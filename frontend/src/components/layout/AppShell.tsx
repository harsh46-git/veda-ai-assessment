"use client";

import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { MobileBottomNav } from "./MobileBottomNav";

export function AppShell({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    // Full grey-gradient background lives on <body>. AppShell just provides spacing.
    <div className="min-h-screen">
      <Sidebar />
      <div className="lg:pl-[296px] flex flex-col min-h-screen">
        <Topbar title={title} />
        <main className="flex-1 px-4 sm:px-6 lg:pr-3 lg:pl-3 pt-6 pb-24 lg:pb-8">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
