"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { VedaAILogo } from "@/components/ui/VedaAILogo";
import {
  HomeIcon,
  GroupsIcon,
  AssignmentsIcon,
  ToolkitIcon,
  LibraryIcon,
  SettingsIcon,
  SparkleIcon,
} from "@/components/ui/icons";
import { useAssignmentStore } from "@/store/useAssignmentStore";

type NavItem = {
  href: string;
  label: string;
  icon: React.FC<{ size?: number; className?: string }>;
  badge?: boolean;
};

const navItems: NavItem[] = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/groups", label: "My Groups", icon: GroupsIcon },
  { href: "/assignments", label: "Assignments", icon: AssignmentsIcon },
  { href: "/toolkit", label: "AI Teacher's Toolkit", icon: ToolkitIcon },
  { href: "/library", label: "My Library", icon: LibraryIcon, badge: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const assignments = useAssignmentStore((s) => s.assignments);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    // Floating card: 12px margin, 16px radius, big drop shadow
    <aside
      className="hidden lg:flex fixed left-3 top-3 bottom-3 w-[280px]
                 bg-white rounded-sidebar shadow-sidebar
                 flex-col p-6 z-30"
    >
      {/* Logo */}
      <div className="mb-14">
        <VedaAILogo size={40} />
      </div>

      {/* Create Assignment — dark button with bright orange 4px ring */}
      <button
        onClick={() => router.push("/assignments/new")}
        className="relative w-full h-[42px] rounded-pill px-6
                   bg-[#272727] text-white text-[16px] font-medium tracking-figma
                   flex items-center justify-center gap-2.5
                   hover:bg-black transition-colors mb-14"
        style={{
          boxShadow:
            "inset 0px -1px 3.5px rgba(177,177,177,0.6), inset 0px 0px 34.5px rgba(255,255,255,0.25)",
        }}
      >
        <span
          className="absolute inset-[-4px] rounded-pill pointer-events-none"
          style={{ border: "4px solid #FF7950" }}
        />
        <SparkleIcon size={16} className="text-white relative" />
        <span className="relative">Create Assignment</span>
      </button>

      {/* Nav */}
      <nav className="flex flex-col gap-2 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${active ? "nav-item-active" : ""}`}
            >
              <Icon size={20} />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && assignments.length > 0 && (
                <span
                  className="px-2.5 py-0.5 rounded-lg text-white text-[14px] font-semibold tracking-figma"
                  style={{
                    background: "#FF5623",
                    boxShadow:
                      "inset 0px 0px 32.3px 0px rgba(255,161,10,0.25), inset 0px 0px 12.6px 0px rgba(255,255,255,0.1)",
                  }}
                >
                  {assignments.length}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <Link href="/settings" className="nav-item mb-2">
        <SettingsIcon size={20} />
        <span>Settings</span>
      </Link>

      {/* School card */}
      <div className="bg-surface-off2 rounded-card p-3 flex items-center gap-2">
        <div
          className="w-[56px] h-[56px] rounded-full shrink-0 flex items-center justify-center
                     text-white font-bold text-[14px] tracking-figma"
          style={{
            background: "linear-gradient(135deg, #2E7D52 0%, #1F5C3D 100%)",
          }}
        >
          DPS
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-bold text-ink-900 truncate tracking-figma leading-[1.4]">
            Delhi Public School
          </div>
          <div className="text-[14px] text-ink-700 truncate tracking-figma leading-[1.4]">
            Bokaro Steel City
          </div>
        </div>
      </div>
    </aside>
  );
}
