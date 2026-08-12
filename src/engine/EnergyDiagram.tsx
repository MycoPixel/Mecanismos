import type { EnergyProfile, Lang } from './types';
import { clamp } from './math';
import { tr } from '../i18n/strings';

interface EnergyDiagramProps {
  t: number;
  energy: EnergyProfile;
  lang: Lang;
}

const W = 240;
const H = 200;
const PAD = 26;
const BASE_Y = H - 30;
const PEAK_Y = 26;

export function EnergyDiagram({ t, energy, lang }: EnergyDiagramProps) {
  const curveY = (x: number) => BASE_Y - (BASE_Y - PEAK_Y) * energy.curve(clamp(x, 0, 1));

  const points: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = i / 40;
    const px = PAD + x * (W - 2 * PAD);
    const py = curveY(x);
    points.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }

  const markX = PAD + t * (W - 2 * PAD);
  const markY = curveY(t);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg">
      <line x1={PAD} y1={BASE_Y} x2={W - PAD} y2={BASE_Y} stroke="var(--panel-border)" strokeWidth={1.5} />
      <path d={points.join(' ')} fill="none" stroke="var(--text-dim)" strokeWidth={2} />
      {energy.peaks.map((p) => {
        const px = PAD + p.x * (W - 2 * PAD);
        const py = curveY(p.x);
        return (
          <text
            key={`${p.label.en}-${p.x}`}
            x={px}
            y={p.below ? py + 18 : py - 10}
            textAnchor="middle"
            fontFamily="JetBrains Mono"
            fontSize={8.5}
            fill="var(--text-dim)"
          >
            {p.label[lang]}
          </text>
        );
      })}
      <text x={PAD} y={H - 12} fontFamily="JetBrains Mono" fontSize={8.5} fill="var(--text-dim)">
        {tr('energyReactants', lang)}
      </text>
      <text x={W - PAD} y={H - 12} textAnchor="end" fontFamily="JetBrains Mono" fontSize={8.5} fill="var(--text-dim)">
        {tr('energyProducts', lang)}
      </text>
      <circle cx={markX} cy={markY} r={9} fill="var(--e-in)" opacity={0.25} />
      <circle cx={markX} cy={markY} r={5} fill="var(--e-in)" />
    </svg>
  );
}
