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
        {tr('stepPrefix', lang)} {index + 1} {tr('stepOf', lang)} {steps.length} ·{' '}
        {/* el prefijo va en mayúsculas por CSS, pero la etiqueta del paso no:
            en mayúsculas "Hβ" se convierte en "HΒ", que se lee como "HB" */}
        <span className="desc-step-label">{active.label[lang]}</span>
      </p>
      <p className="desc-text">{active.desc[lang]}</p>
      {badge && <span className={`badge${badge.visible ? ' show' : ''}`}>{badge.text[lang]}</span>}
    </div>
  );
}
