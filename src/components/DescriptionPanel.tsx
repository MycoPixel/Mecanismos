import type { ReactionStep } from '../engine/types';

interface DescriptionPanelProps {
  steps: ReactionStep[];
  t: number;
  badge?: { text: string; visible: boolean };
}

export function DescriptionPanel({ steps, t, badge }: DescriptionPanelProps) {
  let active = steps[0];
  let index = 0;
  steps.forEach((s, i) => {
    if (t >= s.t - 0.001) {
      active = s;
      index = i;
    }
  });

  return (
    <div className="desc-box">
      <p className="desc-step">
        Paso {index + 1} de {steps.length} · {active.label}
      </p>
      <p className="desc-text">{active.desc}</p>
      {badge && <span className={`badge${badge.visible ? ' show' : ''}`}>{badge.text}</span>}
    </div>
  );
}
