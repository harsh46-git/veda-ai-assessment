import React from "react";

// Matches the Figma logo: 40px rounded-[10px] square with gradient #E56820 → #D45E3E
// and a stylized "V" mark in white.
export function VedaAILogo({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="shrink-0 flex items-center justify-center overflow-hidden"
        style={{
          width: size,
          height: size,
          borderRadius: 10,
          background: "linear-gradient(180deg, #E56820 0%, #D45E3E 100%)",
        }}
      >
        <svg
          width={size * 0.55}
          height={size * 0.5}
          viewBox="0 0 22 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Stylized V — two angled strokes meeting at the bottom */}
          <path
            d="M2 2 L11 18 L20 2"
            stroke="white"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>
      <span
        className="font-bricolage font-bold text-[20px] text-ink-900 tracking-figma leading-none"
      >
        VedaAI
      </span>
    </div>
  );
}
