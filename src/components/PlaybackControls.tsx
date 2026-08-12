import type { Lang } from '../engine/types';
import { tr } from '../i18n/strings';

interface PlaybackControlsProps {
  t: number;
  playing: boolean;
  onPlayPause: () => void;
  onReset: () => void;
  onSeek: (t: number) => void;
  lang: Lang;
}

export function PlaybackControls({ t, playing, onPlayPause, onReset, onSeek, lang }: PlaybackControlsProps) {
  return (
    <>
      <div className="slider-row">
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(t * 1000)}
          onChange={(e) => onSeek(Number(e.target.value) / 1000)}
        />
      </div>
      <div className="btn-row">
        <button className="action primary" onClick={onPlayPause}>
          {playing ? tr('pause', lang) : tr('play', lang)}
        </button>
        <button className="action" onClick={onReset}>
          {tr('reset', lang)}
        </button>
      </div>
    </>
  );
}
