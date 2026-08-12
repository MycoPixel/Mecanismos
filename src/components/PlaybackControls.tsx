interface PlaybackControlsProps {
  t: number;
  playing: boolean;
  onPlayPause: () => void;
  onReset: () => void;
  onSeek: (t: number) => void;
}

export function PlaybackControls({ t, playing, onPlayPause, onReset, onSeek }: PlaybackControlsProps) {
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
          {playing ? '⏸ Pausar' : '▶ Reproducir'}
        </button>
        <button className="action" onClick={onReset}>
          Reiniciar
        </button>
      </div>
    </>
  );
}
