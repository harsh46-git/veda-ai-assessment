"use client";

import { MinusIcon, PlusIcon } from "@/components/ui/icons";

interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}

// Pill-shaped stepper: white bg, 100px radius, 100px wide, 44px tall
// "−   value   +" layout, all in one pill — matches Figma exactly.
export function NumberStepper({ value, onChange, min = 1, max = 100 }: Props) {
  const dec = () => value - 1 >= min && onChange(value - 1);
  const inc = () => value + 1 <= max && onChange(value + 1);

  return (
    <div className="bg-white rounded-pill h-[44px] w-[100px] flex items-center justify-between
                    px-2 py-[11px] border-[1.25px] border-surface-off3">
      <button
        type="button"
        onClick={dec}
        disabled={value <= min}
        className="w-6 h-6 flex items-center justify-center text-ink-900
                   hover:bg-surface-off1 rounded-full
                   disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        aria-label="Decrement"
      >
        <MinusIcon size={14} />
      </button>
      <span className="text-[16px] font-medium text-ink-900 tracking-figma">
        {value}
      </span>
      <button
        type="button"
        onClick={inc}
        disabled={value >= max}
        className="w-6 h-6 flex items-center justify-center text-ink-900
                   hover:bg-surface-off1 rounded-full
                   disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        aria-label="Increment"
      >
        <PlusIcon size={14} />
      </button>
    </div>
  );
}
