import React from "react";

interface IconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const baseProps = (size: number, className = "", strokeWidth = 1.5) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
});

export const HomeIcon = ({ size = 20, className }: IconProps) => (
  // Figma uses a simple 2x2 grid for "Home"
  <svg {...baseProps(size, className, 1.75)}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

export const GroupsIcon = ({ size = 20, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export const AssignmentsIcon = ({ size = 20, className }: IconProps) => (
  // File-text icon to match Figma's "Assignments" line
  <svg {...baseProps(size, className)}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="14" y2="17" />
  </svg>
);

export const ToolkitIcon = ({ size = 20, className }: IconProps) => (
  // Book icon
  <svg {...baseProps(size, className)}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

export const LibraryIcon = ({ size = 20, className }: IconProps) => (
  // Pie/clock-like — Figma shows a circle with a wedge
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2 A10 10 0 0 1 22 12 L12 12 Z" fill="currentColor" opacity="0.15" />
    <line x1="12" y1="2" x2="12" y2="12" />
    <line x1="22" y1="12" x2="12" y2="12" />
  </svg>
);

export const SettingsIcon = ({ size = 20, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

export const BellIcon = ({ size = 20, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

export const PlusIcon = ({ size = 16, className, strokeWidth = 2.2 }: IconProps) => (
  <svg {...baseProps(size, className, strokeWidth)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const MinusIcon = ({ size = 16, className, strokeWidth = 2.2 }: IconProps) => (
  <svg {...baseProps(size, className, strokeWidth)}>
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const SparkleIcon = ({ size = 16, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2l1.5 5.5L19 9l-5.5 1.5L12 16l-1.5-5.5L5 9l5.5-1.5z" />
    <path d="M19 14l.75 2.75L22.5 17.5l-2.75.75L19 21l-.75-2.75L15.5 17.5l2.75-.75z" />
  </svg>
);

export const UploadIcon = ({ size = 24, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

export const ChevronLeftIcon = ({ size = 20, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

export const ChevronDownIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const ChevronRightIcon = ({ size = 20, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

export const SearchIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export const FilterIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

export const DotsVerticalIcon = ({ size = 18, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <circle cx="12" cy="5" r="1.5" />
    <circle cx="12" cy="12" r="1.5" />
    <circle cx="12" cy="19" r="1.5" />
  </svg>
);

export const TrashIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6 M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

export const EyeIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const DownloadIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

export const RefreshIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10" />
    <path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

export const XIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const CalendarIcon = ({ size = 24, className }: IconProps) => (
  // Calendar + plus, matching Figma's icon_line/Calendar_plus
  <svg {...baseProps(size, className, 1.6)}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <line x1="12" y1="14" x2="12" y2="18" />
    <line x1="10" y1="16" x2="14" y2="16" />
  </svg>
);

export const ArrowLeftIcon = ({ size = 20, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

export const ArrowRightIcon = ({ size = 20, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

export const MicIcon = ({ size = 16, className }: IconProps) => (
  <svg {...baseProps(size, className, 1.75)}>
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0" />
    <line x1="12" y1="19" x2="12" y2="22" />
  </svg>
);

// Empty-state illustration — paper with magnifying-glass-and-red-X
export const NoAssignmentsIllustration = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 200 180" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="50" y="35" width="90" height="110" rx="6" fill="#FFFFFF" stroke="#DADADA" strokeWidth="2" />
    <line x1="65" y1="55" x2="115" y2="55" stroke="#F0F0F0" strokeWidth="2" strokeLinecap="round" />
    <line x1="65" y1="68" x2="125" y2="68" stroke="#F0F0F0" strokeWidth="2" strokeLinecap="round" />
    <line x1="65" y1="81" x2="105" y2="81" stroke="#F0F0F0" strokeWidth="2" strokeLinecap="round" />
    <path d="M58 30 C 50 25, 45 30, 50 38" stroke="#A9A9A9" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <circle cx="115" cy="100" r="32" fill="#F6F6F6" stroke="#303030" strokeWidth="3" />
    <line x1="138" y1="123" x2="160" y2="145" stroke="#303030" strokeWidth="4" strokeLinecap="round" />
    <line x1="103" y1="88" x2="127" y2="112" stroke="#FF5623" strokeWidth="4" strokeLinecap="round" />
    <line x1="127" y1="88" x2="103" y2="112" stroke="#FF5623" strokeWidth="4" strokeLinecap="round" />
    <path d="M40 50 L42 55 L47 57 L42 59 L40 64 L38 59 L33 57 L38 55 Z" fill="#FF5623" opacity="0.7" />
    <path d="M165 75 L166 78 L169 79 L166 80 L165 83 L164 80 L161 79 L164 78 Z" fill="#FF5623" opacity="0.5" />
    <circle cx="155" cy="55" r="2.5" fill="#2E7D52" opacity="0.6" />
  </svg>
);
