"use client";

import { ChevronDownIcon, XIcon } from "@/components/ui/icons";
import type { QuestionTypeConfig, QuestionTypeName } from "@/types";

const Q_TYPES: QuestionTypeName[] = [
  "Multiple Choice Questions",
  "Short Answer Questions",
  "Long Answer Questions",
  "Diagram/Graph Based Questions",
  "Numerical Problems",
  "Fill in the Blanks",
  "True/False Questions",
  "Match the Following",
];

interface Props {
  config: QuestionTypeConfig;
  onChange: (patch: Partial<QuestionTypeConfig>) => void;
  onRemove: () => void;
  canRemove: boolean;
}

// Just the dropdown + X. Steppers live in separate columns alongside.
export function QuestionTypeRow({ config, onChange, onRemove, canRemove }: Props) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <select
          value={config.type}
          onChange={(e) => onChange({ type: e.target.value as QuestionTypeName })}
          className="input-pill appearance-none cursor-pointer pr-10"
        >
          {Q_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <ChevronDownIcon
          size={16}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-900 pointer-events-none"
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        className="w-4 h-4 text-ink-700 hover:text-danger
                   disabled:opacity-30 disabled:cursor-not-allowed
                   flex items-center justify-center shrink-0 transition-colors"
        aria-label="Remove question type"
      >
        <XIcon size={16} />
      </button>
    </div>
  );
}
