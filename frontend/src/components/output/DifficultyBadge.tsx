import type { Difficulty } from "@/types";

const styles: Record<Difficulty, string> = {
  easy: "bg-success-light text-success",
  moderate: "bg-warn-light text-warn",
  hard: "bg-danger-light text-danger",
};

const labels: Record<Difficulty, string> = {
  easy: "Easy",
  moderate: "Moderate",
  hard: "Hard",
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-figma ${styles[difficulty]}`}
    >
      {labels[difficulty]}
    </span>
  );
}
