import { useCallback, useEffect, useState } from 'react';
import { EnergyDiagram } from './engine/EnergyDiagram';
import { usePlayback } from './engine/usePlayback';
import { useTheme } from './engine/useTheme';
import { useLanguage } from './engine/useLanguage';
import { REACTIONS, REACTIONS_BY_KEY, DEFAULT_REACTION_KEY } from './reactions';
import { StepList } from './components/StepList';
import { PlaybackControls } from './components/PlaybackControls';
import { ThemeToggle } from './components/ThemeToggle';
import { LanguageToggle } from './components/LanguageToggle';
import { Home } from './components/Home';
import { BookScheme } from './components/BookScheme';
import { ConceptQuiz } from './components/ConceptQuiz';
import type { ReactionCategory } from './engine/types';
import { tr } from './i18n/strings';

type Screen = 'home' | 'sim';
/** Las tres vistas de una reacción: animación interactiva, esquema de libro o quiz conceptual. */
type ViewMode = 'anim' | 'scheme' | 'quiz';

const CATEGORY_NAMES: Record<ReactionCategory, { en: string; es: string }> = {
  substitution: { en: 'Substitution', es: 'Sustitución' },
  elimination: { en: 'Elimination', es: 'Eliminación' },
  addition: { en: 'Addition', es: 'Adición' },
  carbonyl: { en: 'Carbonyl & Enolates', es: 'Carbonilo y Enolatos' },
  aromatic: { en: 'Aromatic', es: 'Aromáticas' },
  pericyclic: { en: 'Pericyclic', es: 'Pericíclicas' },
  radical: { en: 'Radical', es: 'Radicalaria' },
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [activeKey, setActiveKey] = useState(DEFAULT_REACTION_KEY);
  const [activeCategory, setActiveCategory] = useState<ReactionCategory | 'all'>('all');
  const [exportDone, setExportDone] = useState(false);
  // El modo de vista sobrevive al cambio de reacción
  const [viewMode, setViewMode] = useState<ViewMode>('anim');
  const active = REACTIONS_BY_KEY[activeKey];
  const { t, playing, play, stop, reset, seek, tweenTo, rate, setRate } = usePlayback(active.speed);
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
    window.scrollTo({ top: 0 });
  }

  // Al entrar a una reacción, dejar la figura ya fijada arriba. Si se aterriza
  // en scroll 0 el bloque todavía está en su sitio de flujo y se lleva 765px de
  // los 900 de la ventana: no queda altura para leer el primer paso. Va en un
  // efecto y no en el click porque el DOM todavía es el de la pantalla anterior.
  // En modo esquema no hay #stage (la página es un scroll plano): sin salto.
  useEffect(() => {
    if (screen !== 'sim' || viewMode !== 'anim') return;
    const stage = document.getElementById('stage');
    window.scrollTo({ top: stage ? Math.max(0, stage.offsetTop - 10) : 0 });
  }, [screen, activeKey, viewMode]);

  // Índice del paso activo: el último cuyo t ya se alcanzó.
  const stepIndex = active.steps.reduce((acc, s, i) => (t >= s.t - 0.001 ? i : acc), 0);

  // useCallback para que el listener de teclado no se re-suscriba en cada
  // frame: `t` cambia ~60 veces por segundo durante la reproducción.
  const stepBy = useCallback(
    (dir: -1 | 1) => {
      const next = Math.min(active.steps.length - 1, Math.max(0, stepIndex + dir));
      tweenTo(active.steps[next].t);
    },
    [active.steps, stepIndex, tweenTo],
  );

  // Scrollear la lista de pasos mueve la reacción. `tweenTo` ya corta la
  // reproducción, así que el scroll le saca el control al botón de play.
  const seekStep = useCallback(
    (index: number) => {
      const step = active.steps[index];
      if (step) tweenTo(step.t);
    },
    [active.steps, tweenTo],
  );

  // Atajos de teclado para presentar sin ratón. Se ignoran cuando el foco está
  // en un campo o botón, para no secuestrar la navegación por tabulador ni
  //Teclear sobre un botón que ya responde a Enter/Espacio.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = document.activeElement;
      if (el && el !== document.body) {
        const tag = el.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el as HTMLElement).isContentEditable) {
          return;
        }
        if (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      }
      // En modo esquema no hay animación que controlar: los atajos quedan
      // muertos ahí (viewMode llega como dependencia del efecto).
      if (viewMode !== 'anim') return;
      if (e.key === ' ') {
        e.preventDefault();
        if (playing) stop();
        else play();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing, play, stop, stepBy, viewMode]);

  const handleExportSvg = useCallback(() => {
    const svgEl = document.querySelector('#stage svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
    if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
      source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mecanismo-${active.key}-paso${stepIndex + 1}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 2200);
  }, [active.key, stepIndex]);

  const categoriesList: (ReactionCategory | 'all')[] = [
    'all',
    'substitution',
    'elimination',
    'addition',
    'carbonyl',
    'aromatic',
    'pericyclic',
    'radical',
  ];

  const visibleTabs = activeCategory === 'all'
    ? REACTIONS
    : REACTIONS.filter((r) => r.category === activeCategory);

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

          <div className="category-filter-row" style={{ marginBottom: 10 }}>
            {categoriesList.map((cat) => (
              <button
                key={cat}
                className={`cat-pill ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat === 'all' ? tr('allCategories', lang) : CATEGORY_NAMES[cat][lang]}
              </button>
            ))}
          </div>

          <div className="tabs">
            {visibleTabs.map((r) => (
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

          <div className="mode-toggle" role="tablist" aria-label={tr('modeToggleTitle', lang)} title={tr('modeToggleTitle', lang)}>
            <button
              role="tab"
              aria-selected={viewMode === 'anim'}
              className={`mode-btn${viewMode === 'anim' ? ' active' : ''}`}
              onClick={() => setViewMode('anim')}
            >
              {tr('modeAnim', lang)}
            </button>
            <button
              role="tab"
              aria-selected={viewMode === 'scheme'}
              className={`mode-btn${viewMode === 'scheme' ? ' active' : ''}`}
              onClick={() => setViewMode('scheme')}
            >
              {tr('modeScheme', lang)}
            </button>
            <button
              role="tab"
              aria-selected={viewMode === 'quiz'}
              className={`mode-btn${viewMode === 'quiz' ? ' active' : ''}`}
              onClick={() => setViewMode('quiz')}
            >
              {tr('modeQuiz', lang)}
            </button>
          </div>

          {viewMode === 'scheme' ? (
            <BookScheme reaction={active} lang={lang} />
          ) : viewMode === 'quiz' ? (
            <ConceptQuiz reaction={active} lang={lang} />
          ) : (
            <>
          <div id="stage" className="stage-sticky">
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
              <PlaybackControls
                t={t}
                playing={playing}
                onPlayPause={() => (playing ? stop() : play())}
                onReset={reset}
                onSeek={seek}
                onStep={stepBy}
                canStepBack={stepIndex > 0}
                canStepFwd={stepIndex < active.steps.length - 1}
                rate={rate}
                onRateChange={setRate}
                onExportSvg={handleExportSvg}
                exportDone={exportDone}
                lang={lang}
              />
              <p className="kbd-hint">{tr('stepNavHint', lang)}</p>
            </div>
          </div>

          <StepList
            steps={active.steps}
            MoleculeView={MoleculeView}
            activeIndex={stepIndex}
            playing={playing}
            onSeekStep={seekStep}
            badge={badge}
            lang={lang}
          />
            </>
          )}
        </>
      )}
    </div>
  );
}
