import { useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import type { MoleculeViewProps } from '../engine/types';
import { HideArrowsContext } from '../engine/arrowsContext';

/** Margen en unidades de usuario alrededor del contenido, para que nada quede pegado al borde. */
const PAD = 14;

interface StepFigureProps {
  MoleculeView: ComponentType<MoleculeViewProps>;
  /** Instante congelado: el paso dibujado con sus flechas completas. */
  t: number;
  /** Etiqueta del paso, para el texto alternativo. */
  label: string;
  figureLabel: string;
  /**
   * Panel "resultado" del esquema de libro: dibujar la estructura SIN flechas.
   * Lo resuelve el contexto HideArrows (CurvedArrow lo consume), pero el
   * proveedor vive acá para que cada panel decida de forma independiente.
   */
  hideArrows?: boolean;
}

/**
 * Caja del contenido en el espacio del `viewBox`.
 *
 * `getBBox()` devuelve la caja en el espacio del propio elemento, es decir ANTES
 * de su `transform`: todas las vistas envuelven el dibujo en
 * `<g transform="scale(1.35)">`, así que el recorte hay que pasarlo por esa
 * matriz. Sin hacerlo, el viewBox quedaba 1.35 veces más chico que el
 * contenido y la figura salía recortada, sin el carbono central.
 */
function contentBox(g: SVGGraphicsElement): DOMRect | null {
  let box: DOMRect;
  try {
    box = g.getBBox();
  } catch {
    return null; // SVG todavía no medible: se sigue con el lienzo por defecto
  }
  if (!box.width || !box.height || !Number.isFinite(box.x)) return null;

  const m = g.transform.baseVal.consolidate()?.matrix;
  if (!m) return box;

  // Los tres parámetros que no son 0/1 complicarían la caja; el dibujo de estas
  // reacciones sólo usa escala uniforme, con lo que alcanza con transformar las
  // cuatro esquinas y volver a tomar los extremos.
  const xs = [box.x, box.x + box.width].map((x) => m.a * x + m.c * box.y + m.e);
  const ys = [box.y, box.y + box.height].map((y) => m.b * box.x + m.d * y + m.f);
  const x = Math.min(m.a * box.x + m.c * box.y + m.e, m.a * (box.x + box.width) + m.c * box.y + m.e);
  const y = Math.min(m.b * box.x + m.d * box.y + m.f, m.b * box.x + m.d * (box.y + box.height) + m.f);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  return new DOMRect(x, y, w, h);
}

/**
 * Figura de un paso, al estilo de un libro: la molécula congelada en el estado
 * que corresponde a ese paso, con las flechas curvas de ese paso ya dibujadas.
 *
 * Recorta el lienzo al contenido real. Las vistas usan un lienzo de 1215×567,
 * dimensionado para que la molécula viaje de un lado al otro durante la
 * animación, así que casi todo queda vacío: sin recortar, una figura de 180 px
 * de alto mostraría la estructura con un radio de 2 px, ilegible. Como se mide
 * sobre lo dibujado en ese instante, las flechas que entran desde afuera
 * tampoco reservan espacio vacío.
 *
 * El recorte se pasa a la propia MoleculeView en vez de envolverla en otro
 * `<svg>`: un SVG anidado con su propio viewBox no se renderiza bien.
 */
export function StepFigure({ MoleculeView, t, label, figureLabel, hideArrows }: StepFigureProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [viewBox, setViewBox] = useState<string | null>(null);

  useLayoutEffect(() => {
    const g = wrapRef.current?.querySelector('svg > g') as SVGGraphicsElement | null;
    if (!g) return;
    const box = contentBox(g);
    if (!box) return;
    setViewBox(`${box.x - PAD} ${box.y - PAD} ${box.width + PAD * 2} ${box.height + PAD * 2}`);
  }, [t]);

  const view = (
    <div className="step-figure" ref={wrapRef} role="img" aria-label={`${figureLabel}: ${label}`}>
      <MoleculeView t={t} figure viewBox={viewBox ?? undefined} />
    </div>
  );

  // El proveedor va por panel, no por página: en una misma fila del esquema
  // conviven la figura CON flechas (izquierda) y el resultado SIN ellas.
  if (!hideArrows) return view;
  return <HideArrowsContext.Provider value={true}>{view}</HideArrowsContext.Provider>;
}
