"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  AssignmentsIcon,
  LibraryIcon,
  ToolkitIcon,
} from "@/components/ui/icons";

const items = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/assignments", label: "Assignments", icon: AssignmentsIcon },
  { href: "/library", label: "Library", icon: LibraryIcon },
  { href: "/toolkit", label: "Toolkit", icon: ToolkitIcon },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 bg-btn-dark text-white
                 px-2 py-2 flex items-center justify-around z-30 rounded-t-2xl"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors
                        ${active ? "text-brand" : "text-white/70"}`}
          >
            <Icon size={20} />
            <span className="text-[11px] font-medium tracking-figma">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
