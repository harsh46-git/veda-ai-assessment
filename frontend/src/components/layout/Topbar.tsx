"use client";

import { useRouter, usePathname } from "next/navigation";
import { BellIcon, ChevronLeftIcon, ChevronDownIcon } from "@/components/ui/icons";
import { useSocket } from "@/hooks/useSocket";

export function Topbar({ title }: { title?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { connected } = useSocket();

  return (
    // Floating glass pill: bg rgba(255,255,255,0.75), radius 16, 56px tall
    <header
      className="sticky top-3 mx-3 lg:ml-[300px] lg:mr-3 z-20 h-[56px]
                 flex items-center gap-2 pl-6 pr-3 rounded-card backdrop-blur-md"
      style={{ background: "rgba(255, 255, 255, 0.75)" }}
    >
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="w-10 h-10 rounded-full bg-white hover:bg-surface-off1
                   flex items-center justify-center transition-colors shrink-0"
        aria-label="Back"
      >
        <ChevronLeftIcon size={20} className="text-ink-900" />
      </button>

      <h1 className="flex-1 text-[16px] font-semibold text-ink-400 tracking-figma truncate">
        {title || "Assignment"}
      </h1>

      {/* Live indicator */}
      <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-surface-off1">
        <span className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-success animate-pulse" : "bg-ink-400"}`} />
        <span className="text-[12px] text-ink-700 font-medium tracking-figma">
          {connected ? "Live" : "Offline"}
        </span>
      </div>

      {/* Bell with notification dot */}
      <button
        className="w-9 h-9 rounded-full bg-surface-off1 hover:bg-surface-off2
                   text-ink-900 flex items-center justify-center transition-colors relative shrink-0"
      >
        <BellIcon size={20} />
        <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-brand" />
      </button>

      {/* User dropdown */}
      <div className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-card hover:bg-surface-off1 cursor-pointer transition-colors">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold tracking-figma"
          style={{ background: "linear-gradient(135deg, #FF5623 0%, #FF7950 100%)" }}
        >
          JD
        </div>
        <span className="text-[16px] font-semibold text-ink-900 tracking-figma hidden sm:inline">
          John Doe
        </span>
        <ChevronDownIcon size={20} className="text-ink-700" />
      </div>
    </header>
  );
}
