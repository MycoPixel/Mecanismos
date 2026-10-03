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
  lang: Lang;
}

export function PlaybackControls({
  t, playing, onPlayPause, onReset, onSeek, onStep, canStepBack, canStepFwd, lang,
}: PlaybackControlsProps) {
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
      </div>
    </>
  );
}
