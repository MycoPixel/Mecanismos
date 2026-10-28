import type { Lang, ReactionModule, SchemeRow } from '../engine/types';
import { tr } from '../i18n/strings';
import { StepFigure } from './StepFigure';

interface BookSchemeProps {
  reaction: ReactionModule;
  lang: Lang;
}

/**
 * Flecha horizontal entre los dos paneles de una fila, con la anotación de
 * libro encima ("–H₂O", "hν"...). En pantallas angostas el CSS la rota 90° y
 * pasa a apuntar hacia abajo, como en un esquema apilado.
 */
function SchemeArrow({ note, lang }: { note?: SchemeRow['note']; lang: Lang }) {
  return (
    <div className="scheme-arrow" aria-hidden="true">
      {note && <span className="scheme-note">{note[lang]}</span>}
      <svg viewBox="0 0 84 12" xmlns="http://www.w3.org/2000/svg">
        <line x1={1} y1={6} x2={72} y2={6} stroke="var(--bond)" strokeWidth={2} strokeLinecap="round" />
        <polygon points="84,6 71,1 71,11" fill="var(--bond)" />
      </svg>
    </div>
  );
}

/**
 * El mecanismo completo, desplegado de una vez, como en un libro.
 *
 * Cada fila muestra el paso con sus flechas de electrones ya dibujadas
 * (izquierda) y el estado resultante limpio (derecha); la etiqueta de la fila
 * y una anotación opcional sobre la flecha ("–H₂O") cuentan qué pasó. Es la
 * contraparte estática de la simulación: la misma MoleculeView congelada en
 * los mismos instantes `figureT` que ya usa la lista de pasos, así que las dos
 * vistas nunca se contradicen.
 *
 * Las filas vienen de `reaction.scheme` (autorradas: marcan qué pasos son
 * cinéticos y cuáles estados). Si un módulo no trae esquema, se cae a un modo
 * automático de una fila por paso para no quedar nunca sin la vista.
 */
export function BookScheme({ reaction, lang }: BookSchemeProps) {
  const { steps, scheme, MoleculeView } = reaction;

  // Fallback: una fila por paso con flechas imaginable. Nunca debería usarse
  // en las 17 reacciones registradas (todas traen `scheme` autorrado), pero
  // evita un hueco en blanco si alguien registra un módulo a medias.
  const rows: SchemeRow[] =
    scheme ?? steps.map((_, i) => ({ left: i, right: i + 1 < steps.length ? i + 1 : undefined }));

  return (
    <section className="scheme" aria-label={tr('schemeTitle', lang)}>
      <h2 className="scheme-title">{tr('schemeTitle', lang)}</h2>
      <p className="scheme-hint">{tr('schemeHint', lang)}</p>

      <ol className="scheme-list">
        {rows.map((row, i) => {
          const leftStep = steps[row.left];
          if (!leftStep) return null;
          const label = (row.label ?? leftStep.label)[lang];
          const productT = row.rightT ?? (row.right !== undefined ? steps[row.right]?.figureT : 1) ?? 1;
          return (
            <li className="scheme-row" key={`${row.left}-${row.right ?? 'end'}`}>
              <div className="scheme-figs">
                <div className="scheme-cell">
                  <StepFigure
                    MoleculeView={MoleculeView}
                    t={leftStep.figureT}
                    label={label}
                    figureLabel={tr('stepFigureLabel', lang)}
                  />
                </div>
                <SchemeArrow note={row.note} lang={lang} />
                <div className="scheme-cell">
                  <StepFigure
                    MoleculeView={MoleculeView}
                    t={productT}
                    hideArrows
                    label={`${label} →`}
                    figureLabel={tr('schemeResultLabel', lang)}
                  />
                </div>
              </div>
              <div className="scheme-cap">
                <span className="scheme-num">{i + 1}</span>
                <span className="scheme-label">{label}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
