import { useState } from 'react';
import { EnergyDiagram } from './engine/EnergyDiagram';
import { usePlayback } from './engine/usePlayback';
import { useTheme } from './engine/useTheme';
import { useLanguage } from './engine/useLanguage';
import { REACTIONS, REACTIONS_BY_KEY, DEFAULT_REACTION_KEY } from './reactions';
import { StepRow } from './components/StepRow';
import { DescriptionPanel } from './components/DescriptionPanel';
import { PlaybackControls } from './components/PlaybackControls';
import { ThemeToggle } from './components/ThemeToggle';
import { LanguageToggle } from './components/LanguageToggle';
import { Home } from './components/Home';
import { tr } from './i18n/strings';

type Screen = 'home' | 'sim';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [activeKey, setActiveKey] = useState(DEFAULT_REACTION_KEY);
  const active = REACTIONS_BY_KEY[activeKey];
  const { t, playing, play, stop, reset, seek, tweenTo } = usePlayback(active.speed);
  const { choice: themeChoice, cycle: cycleTheme } = useTheme();
  const { lang, toggle: toggleLang } = useLanguage();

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
        <p className="eyebrow">{tr('appName', lang)}</p>
        <div className="top-toggles">
          <LanguageToggle lang={lang} onToggle={toggleLang} />
          <ThemeToggle choice={themeChoice} onCycle={cycleTheme} lang={lang} />
        </div>
      </div>

      {screen === 'home' ? (
        <Home reactions={REACTIONS} onSelect={selectFromHome} lang={lang} />
      ) : (
        <>
          <button className="back-btn" onClick={goHome}>
            {tr('backButton', lang)}
          </button>

          <div className="tabs">
            {REACTIONS.map((r) => (
              <button
                key={r.key}
                className={`tab-btn${r.key === activeKey ? ' active' : ''}`}
                onClick={() => switchTo(r.key)}
              >
                {r.tabLabel[lang]}
              </button>
            ))}
          </div>

          <h1 dangerouslySetInnerHTML={{ __html: active.title[lang] }} />
          <p className="equation" dangerouslySetInnerHTML={{ __html: active.equation[lang] }} />

          <div className="panel">
            <div className="stage-grid">
              <div>
                <MoleculeView t={t} />
              </div>
              <div>
                <p className="energy-title">{tr('energyCoord', lang)}</p>
                <EnergyDiagram t={t} energy={active.energy} lang={lang} />
              </div>
            </div>

            <div className="legend">
              {/* las reacciones de adición no tienen grupo saliente: ocultan los
                  tres ítems universales y describen los suyos con extraLegend */}
              {active.universalLegend !== false && (
                <>
                  <div className="legend-item">
                    <span className="swatch" style={{ background: 'var(--e-in)' }} />
                    {tr('legendNucleophile', lang)}
                  </div>
                  <div className="legend-item">
                    <span className="swatch" style={{ background: 'var(--e-out)' }} />
                    {tr('legendLeaving', lang)}
                  </div>
                  <div className="legend-item">
                    <span className="swatch" style={{ background: 'var(--bond)' }} />
                    {tr('legendSigma', lang)}
                  </div>
                </>
              )}
              {active.extraLegend?.map((label) => (
                <div className="legend-item" key={label.en}>
                  <span className="swatch-dashed" />
                  {label[lang]}
                </div>
              ))}
            </div>
          </div>

          <div className="panel controls-panel">
            <StepRow steps={active.steps} t={t} onSelect={tweenTo} lang={lang} />
            <PlaybackControls
              t={t}
              playing={playing}
              onPlayPause={() => (playing ? stop() : play())}
              onReset={reset}
              onSeek={seek}
              lang={lang}
            />
            <DescriptionPanel steps={active.steps} t={t} badge={badge} lang={lang} />
          </div>
        </>
      )}
    </div>
  );
}
