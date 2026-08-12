import type { ReactionStep } from '../engine/types';

interface StepRowProps {
  steps: ReactionStep[];
  t: number;
  onSelect: (t: number) => void;
}

export function StepRow({ steps, t, onSelect }: StepRowProps) {
  let activeIndex = 0;
  steps.forEach((s, i) => {
    if (t >= s.t - 0.001) activeIndex = i;
  });

  return (
    <div className="step-row">
      {steps.map((s, i) => (
        <button
          key={s.label}
          className={`step-btn${i === activeIndex ? ' active' : ''}`}
          onClick={() => onSelect(s.t)}
        >
          <span className="step-dot" />
          <span className="step-label">{s.label}</span>
        </button>
      ))}
    </div>
  );
}
