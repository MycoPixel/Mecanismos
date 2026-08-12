import { useState } from 'react';
import { EnergyDiagram } from './engine/EnergyDiagram';
import { usePlayback } from './engine/usePlayback';
import { useTheme } from './engine/useTheme';
import { REACTIONS, REACTIONS_BY_KEY, DEFAULT_REACTION_KEY } from './reactions';
import { StepRow } from './components/StepRow';
import { DescriptionPanel } from './components/DescriptionPanel';
import { PlaybackControls } from './components/PlaybackControls';
import { ThemeToggle } from './components/ThemeToggle';
import { Home } from './components/Home';

type Screen = 'home' | 'sim';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [activeKey, setActiveKey] = useState(DEFAULT_REACTION_KEY);
  const active = REACTIONS_BY_KEY[activeKey];
  const { t, playing, play, stop, reset, seek, tweenTo } = usePlayback(active.speed);
  const { choice: themeChoice, cycle: cycleTheme } = useTheme();

  function switchTo(key: string) {
    if (key === activeKey) return;
    stop();
    reset();
    setActiveKey(key);
  }

  function selectFromHome(key: string) {
    switchTo(key);
    setScreen('sim');
  }

  function goHome() {
    stop();
    reset();
    setScreen('home');
  }

  const MoleculeView = active.MoleculeView;
  const badge = active.badge?.(t);

  return (
    <div className="wrap">
      <div className="top-row">
        <p className="eyebrow">Mecanismos en movimiento</p>
        <ThemeToggle choice={themeChoice} onCycle={cycleTheme} />
      </div>

      {screen === 'home' ? (
        <Home reactions={REACTIONS} onSelect={selectFromHome} />
      ) : (
        <>
          <button className="back-btn" onClick={goHome}>
            ← Elegir otra reacción
          </button>

          <div className="tabs">
            {REACTIONS.map((r) => (
              <button
                key={r.key}
                className={`tab-btn${r.key === activeKey ? ' active' : ''}`}
                onClick={() => switchTo(r.key)}
              >
                {r.tabLabel}
              </button>
            ))}
          </div>

          <h1 dangerouslySetInnerHTML={{ __html: active.title }} />
          <p className="equation" dangerouslySetInnerHTML={{ __html: active.equation }} />

          <div className="panel">
            <div className="stage-grid">
              <div>
                <MoleculeView t={t} />
              </div>
              <div>
                <p className="energy-title">Coordenada de reacción</p>
                <EnergyDiagram t={t} energy={active.energy} />
              </div>
            </div>

            <div className="legend">
              <div className="legend-item">
                <span className="swatch" style={{ background: 'var(--e-in)' }} />
                Par electrónico del nucleófilo/base
              </div>
              <div className="legend-item">
                <span className="swatch" style={{ background: 'var(--e-out)' }} />
                Par electrónico del grupo saliente
              </div>
              <div className="legend-item">
                <span className="swatch" style={{ background: 'var(--bond)' }} />
                Enlace σ
              </div>
              {active.extraLegend?.map((label) => (
                <div className="legend-item" key={label}>
                  <span className="swatch-dashed" />
                  {label}
                </div>
              ))}
            </div>
          </div>

          <div className="panel controls-panel">
            <StepRow steps={active.steps} t={t} onSelect={tweenTo} />
            <PlaybackControls
              t={t}
              playing={playing}
              onPlayPause={() => (playing ? stop() : play())}
              onReset={reset}
              onSeek={seek}
            />
            <DescriptionPanel steps={active.steps} t={t} badge={badge} />
          </div>
        </>
      )}
    </div>
  );
}
