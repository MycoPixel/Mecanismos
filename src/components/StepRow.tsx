import type { ReactionStep, Lang } from '../engine/types';

interface StepRowProps {
  steps: ReactionStep[];
  t: number;
  onSelect: (t: number) => void;
  lang: Lang;
}

export function StepRow({ steps, t, onSelect, lang }: StepRowProps) {
  let activeIndex = 0;
  steps.forEach((s, i) => {
    if (t >= s.t - 0.001) activeIndex = i;
  });

  return (
    <div className="step-row">
      {steps.map((s, i) => (
        <button
          key={s.label.en}
          className={`step-btn${i === activeIndex ? ' active' : ''}`}
          onClick={() => onSelect(s.t)}
        >
          <span className="step-dot" />
          <span className="step-label">{s.label[lang]}</span>
        </button>
      ))}
    </div>
  );
}
