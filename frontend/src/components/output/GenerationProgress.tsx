"use client";

import { SparkleIcon } from "@/components/ui/icons";

interface Props {
  progress: number;
  label: string;
}

const STEPS = [
  { threshold: 0, label: "Analyzing your inputs..." },
  { threshold: 20, label: "Structuring sections..." },
  { threshold: 45, label: "Generating questions with AI..." },
  { threshold: 75, label: "Building answer key..." },
  { threshold: 95, label: "Finalizing..." },
];

export function GenerationProgress({ progress, label }: Props) {
  return (
    <div className="max-w-2xl mx-auto py-12 animate-fade-in">
      <div
        className="rounded-card32 p-8 sm:p-12 text-center"
        style={{ background: "rgba(255, 255, 255, 0.5)" }}
      >
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full bg-brand/10 animate-pulse-soft" />
          <div className="absolute inset-0 flex items-center justify-center text-brand">
            <SparkleIcon size={32} />
          </div>
        </div>

        <h2 className="text-[20px] font-bold text-ink-900 tracking-figma mb-2 leading-[1.4]">
          Generating your question paper
        </h2>
        <p className="text-[14px] text-ink-700 tracking-figma mb-6">
          {label || "Connecting to AI service..."}
        </p>

        <div className="max-w-md mx-auto">
          <div className="h-2 bg-surface-off2 rounded-full overflow-hidden shimmer">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${Math.max(progress, 5)}%`,
                background: "linear-gradient(90deg, #FF5623 0%, #FF7950 100%)",
              }}
            />
          </div>
          <p className="text-[12px] text-ink-700 tracking-figma mt-2 font-mono">
            {Math.round(progress)}%
          </p>
        </div>

        <ul className="mt-8 space-y-2 text-left max-w-md mx-auto">
          {STEPS.map((step, idx) => {
            const done = progress >= step.threshold + 15;
            const active = progress >= step.threshold && !done;
            return (
              <li key={idx} className="flex items-center gap-3 text-[14px] tracking-figma">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors duration-300
                    ${done ? "bg-success text-white"
                      : active ? "bg-brand text-white animate-pulse-soft"
                      : "bg-white text-ink-400 border border-surface-off3"}`}
                >
                  {done ? "✓" : idx + 1}
                </span>
                <span
                  className={`${done ? "text-ink-700" : active ? "text-ink-900 font-semibold" : "text-ink-400"}`}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
