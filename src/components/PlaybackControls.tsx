import type { Lang } from '../engine/types';
import { tr } from '../i18n/strings';
import { Icon } from './icons';

interface PlaybackControlsProps {
  t: number;
  playing: boolean;
  onPlayPause: () => void;
  onReset: () => void;
  onSeek: (t: number) => void;
  onStep: (dir: -1 | 1) => void;
  canStepBack: boolean;
  canStepFwd: boolean;
  rate: number;
  onRateChange: (r: number) => void;
  onExportSvg: () => void;
  exportDone: boolean;
  lang: Lang;
}

const RATES = [0.5, 1, 1.5];

export function PlaybackControls({
  t, playing, onPlayPause, onReset, onSeek, onStep, canStepBack, canStepFwd,
  rate, onRateChange, onExportSvg, exportDone, lang,
}: PlaybackControlsProps) {
  return (
    <div className="controls">
      <div className="transport">
        <button className="icon-btn" onClick={() => onStep(-1)} disabled={!canStepBack} title={tr('prevStepHint', lang)} aria-label={tr('prevStep', lang)}>
          <Icon name="prev" />
        </button>
        <button className="icon-btn play" onClick={onPlayPause} title={tr('playHint', lang)} aria-label={tr(playing ? 'pause' : 'play', lang)}>
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <button className="icon-btn" onClick={() => onStep(1)} disabled={!canStepFwd} title={tr('nextStepHint', lang)} aria-label={tr('nextStep', lang)}>
          <Icon name="next" />
        </button>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(t * 1000)}
          onChange={(e) => onSeek(Number(e.target.value) / 1000)}
          aria-label={tr('sliderLabel', lang)}
          aria-valuetext={`${Math.round(t * 100)}%`}
        />
      </div>
      <div className="controls-extra">
        <div className="rate-selector" role="group" aria-label={tr('speedLabel', lang)}>
          {RATES.map((r) => (
            <button key={r} className="rate-btn" aria-pressed={rate === r} onClick={() => onRateChange(r)}>
              {r.toLocaleString(lang)}×
            </button>
          ))}
        </div>
        <button className="text-btn" onClick={onReset}>
          <Icon name="restart" />
          {tr('reset', lang)}
        </button>
        <button className="text-btn" onClick={onExportSvg}>
          <Icon name="download" />
          {tr(exportDone ? 'exportSvgDone' : 'exportSvg', lang)}
        </button>
      </div>
    </div>
  );
}
