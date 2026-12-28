import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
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
import { Stage } from './components/Stage';
import { Icon } from './components/icons';
import { restingT } from './engine/timeline';
import { CATEGORIES, CATEGORY_NAMES, tr } from './i18n/strings';

type Screen = 'home' | 'sim';
/** Las tres vistas de una reacción: animación interactiva, esquema de libro o quiz conceptual. */
type ViewMode = 'anim' | 'scheme' | 'quiz';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [activeKey, setActiveKey] = useState(DEFAULT_REACTION_KEY);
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

  // Cada reacción se abre desde arriba. Es un layout effect para que corra
  // antes de que la lista de pasos lea la posición de scroll.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen, activeKey]);

  useEffect(() => {
    document.title = tr('appName', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Índice del paso activo: el último cuyo t ya se alcanzó.
  const stepIndex = active.steps.reduce((acc, s, i) => (t >= s.t - 0.001 ? i : acc), 0);

  // useCallback para que el listener de teclado no se re-suscriba en cada
  // frame: `t` cambia ~60 veces por segundo durante la reproducción.
  const stepBy = useCallback(
    (dir: -1 | 1) => {
      const next = Math.min(active.steps.length - 1, Math.max(0, stepIndex + dir));
      if (next !== stepIndex) tweenTo(next === 0 ? 0 : restingT(active.steps, next));
    },
    [active.steps, stepIndex, tweenTo],
  );

  // Scrollear la lista de pasos mueve la reacción. `tweenTo` ya corta la
  // reproducción, así que el scroll le saca el control al botón de play.
  const seekStep = useCallback(
    (index: number) => {
      if (active.steps[index]) tweenTo(index === 0 ? 0 : restingT(active.steps, index));
    },
    [active.steps, tweenTo],
  );

  // Atajos de teclado para presentar sin ratón. Se ignoran cuando el foco está
  // en un campo o botón, para no secuestrar la navegación por tabulador ni
  // teclear sobre un botón que ya responde a Enter/Espacio.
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
    const svgEl = document.querySelector('#stage svg.mech-svg');
    if (!svgEl) return;
    // El archivo se abre fuera de la app: las variables CSS van resueltas.
    const styles = getComputedStyle(document.documentElement);
    const [x, y, width, height] = svgEl.getAttribute('viewBox')!.split(' ').map(Number);
    const source = new XMLSerializer()
      .serializeToString(svgEl)
      .replace(/^<svg/, `<svg width="${width * 2}" height="${height * 2}"`)
      .replace(/(<svg[^>]*>)/, `$1<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="var(--panel)"/>`)
      .replace(/var\((--[\w-]+)\)/g, (_, name: string) => styles.getPropertyValue(name).trim());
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

  const ordered = CATEGORIES.flatMap((cat) => REACTIONS.filter((r) => r.category === cat));
  const activeIndexInList = ordered.findIndex((r) => r.key === activeKey);
  const neighbour = (dir: -1 | 1) => ordered[(activeIndexInList + dir + ordered.length) % ordered.length].key;
  const badge = active.badge?.(t);

  return (
    <div className="wrap">
      <header className="top-row">
        {screen === 'home' ? (
          <p className="app-name">{tr('appName', lang)}</p>
        ) : (
          <button className="back-btn" onClick={goHome}>
            <Icon name="left" />
            {tr('backButton', lang)}
          </button>
        )}
        <div className="top-toggles">
          <LanguageToggle lang={lang} onToggle={toggleLang} />
          <ThemeToggle choice={themeChoice} onCycle={cycleTheme} lang={lang} />
        </div>
      </header>

      {screen === 'home' ? (
        <Home reactions={REACTIONS} onSelect={selectFromHome} lang={lang} />
      ) : (
        <>
          <h1 dangerouslySetInnerHTML={{ __html: active.title[lang] }} />
          <p className="equation" dangerouslySetInnerHTML={{ __html: active.equation[lang] }} />

          <div className="toolbar">
            <div className="mode-toggle" role="group" aria-label={tr('modeToggleTitle', lang)}>
              {(['anim', 'scheme', 'quiz'] as const).map((mode) => (
                <button key={mode} className="mode-btn" aria-pressed={viewMode === mode} onClick={() => setViewMode(mode)}>
                  {tr(mode === 'anim' ? 'modeAnim' : mode === 'scheme' ? 'modeScheme' : 'modeQuiz', lang)}
                </button>
              ))}
            </div>

            <div className="picker">
              <button className="chip-btn" onClick={() => switchTo(neighbour(-1))} aria-label={tr('prevReaction', lang)} title={tr('prevReaction', lang)}>
                <Icon name="left" />
              </button>
              <select value={activeKey} onChange={(e) => switchTo(e.target.value)} aria-label={tr('pickReaction', lang)}>
                {CATEGORIES.map((cat) => (
                  <optgroup key={cat} label={CATEGORY_NAMES[cat][lang]}>
                    {REACTIONS.filter((r) => r.category === cat).map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.tabLabel[lang]}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <button className="chip-btn" onClick={() => switchTo(neighbour(1))} aria-label={tr('nextReaction', lang)} title={tr('nextReaction', lang)}>
                <Icon name="right" />
              </button>
            </div>
          </div>

          {viewMode === 'scheme' ? (
            <BookScheme reaction={active} lang={lang} />
          ) : viewMode === 'quiz' ? (
            <ConceptQuiz key={activeKey} reaction={active} lang={lang} />
          ) : (
            <div className="player">
              <Stage reaction={active} t={t} stepIndex={stepIndex} lang={lang}>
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
              </Stage>
              <StepList
                key={activeKey}
                steps={active.steps}
                activeIndex={stepIndex}
                playing={playing}
                onSeekStep={seekStep}
                badge={badge}
                lang={lang}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
