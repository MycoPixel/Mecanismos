import type { Lang } from '../engine/types';
import { tr } from '../i18n/strings';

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

export function PlaybackControls({
  t, playing, onPlayPause, onReset, onSeek, onStep, canStepBack, canStepFwd,
  rate, onRateChange, onExportSvg, exportDone, lang,
}: PlaybackControlsProps) {
  const rates = [0.5, 1, 1.5];

  return (
    <>
      <div className="slider-row">
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(t * 1000)}
          onChange={(e) => onSeek(Number(e.target.value) / 1000)}
          aria-label={tr('sliderLabel', lang)}
          aria-valuetext={`${Math.round(t * 100)}%`}
        />
        <span className="slider-pct">{Math.round(t * 100)}%</span>
      </div>
      <div className="btn-row">
        <button className="action primary" onClick={onPlayPause} title={tr('playHint', lang)}>
          {playing ? tr('pause', lang) : tr('play', lang)}
        </button>
        <button className="action" onClick={onReset}>
          {tr('reset', lang)}
        </button>
        <span className="btn-gap" />
        <button className="action" onClick={() => onStep(-1)} disabled={!canStepBack} title={tr('prevStepHint', lang)}>
          {tr('prevStep', lang)}
        </button>
        <button className="action" onClick={() => onStep(1)} disabled={!canStepFwd} title={tr('nextStepHint', lang)}>
          {tr('nextStep', lang)}
        </button>

        <span className="btn-gap" />
        <div className="rate-selector" title={tr('speedLabel', lang)}>
          {rates.map((r) => (
            <button
              key={r}
              className={`rate-btn ${rate === r ? 'active' : ''}`}
              onClick={() => onRateChange(r)}
            >
              {r}×
            </button>
          ))}
        </div>

        <button
          className={`action export-btn ${exportDone ? 'export-done' : ''}`}
          onClick={onExportSvg}
          title={tr('exportSvg', lang)}
        >
          {exportDone ? tr('exportSvgDone', lang) : tr('exportSvg', lang)}
        </button>
      </div>
    </>
  );
}
