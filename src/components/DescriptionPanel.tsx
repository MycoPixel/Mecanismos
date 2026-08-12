import type { ReactionStep, Lang, LocalizedText } from '../engine/types';
import { tr } from '../i18n/strings';

interface DescriptionPanelProps {
  steps: ReactionStep[];
  t: number;
  badge?: { text: LocalizedText; visible: boolean };
  lang: Lang;
}

export function DescriptionPanel({ steps, t, badge, lang }: DescriptionPanelProps) {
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
        {tr('stepPrefix', lang)} {index + 1} {tr('stepOf', lang)} {steps.length} · {active.label[lang]}
      </p>
      <p className="desc-text">{active.desc[lang]}</p>
      {badge && <span className={`badge${badge.visible ? ' show' : ''}`}>{badge.text[lang]}</span>}
    </div>
  );
}
