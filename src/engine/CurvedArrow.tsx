import { paramAtArcLength, quadPoint, smoothstep, tangentAngleDeg, type Point } from './math';
import { useHideArrows } from './arrowsContext';

interface CurvedArrowProps {
  p0: Point;
  p1: Point;
  p2: Point;
  /** Progreso crudo de la ventana temporal de esta flecha, 0 a 1 (se suaviza internamente). */
  progress: number;
  color: string;
  /** Radio del punto que representa el par de electrones viajando. */
  dotRadius?: number;
  /**
   * Modo figura: dibuja la flecha como en un libro — trazo completo y punta,
   * sin el punto de electrón viajero. El punto existe para Suggestar movimiento
   * durante la reproducción; en una figura estática sólo estorba, porque cae
   * justo encima de la punta.
   */
  static?: boolean;
  /**
   * Media cabeza ("pez", fishhook): se mueve UN solo electrón, no un par.
   * Es la convención de los mecanismos radicalarios (homólisis, abstracción
   * de H por un radical, etc.). La punta lleva una sola aleta en vez de dos.
   */
  half?: boolean;
}

/**
 * Flecha de mecanismo con punto de electrón viajero y punta de flecha.
 * La revelación es por longitud de arco (no por el parámetro crudo de Bézier),
 * así la velocidad visual es uniforme. La punta solo se dibuja en el último
 * ~18% del trazo, orientada según la tangente real en ese punto — nunca
 * aparece antes de que la línea haya llegado.
 */
export function CurvedArrow({ p0, p1, p2, progress, color, dotRadius = 5, static: isStatic = false, half = false }: CurvedArrowProps) {
  // El esquema de libro pide paneles "resultado": estructura desnuda, sin
  // flechas. El contexto viene del panel derecho de BookScheme y acá —el
  // único punto por el que pasa toda flecha— se corta el dibujo.
  if (useHideArrows()) return null;

  const reveal = smoothstep(progress);
  if (reveal <= 0) return null;

  const f = paramAtArcLength(p0, p1, p2, reveal);
  const tip = quadPoint(p0, p1, p2, f);
  const angle = tangentAngleDeg(p0, p1, p2, f);
  const headOpacity = smoothstep((reveal - 0.82) / 0.18);

  const d = `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`;
  // Aproximamos el largo total con el mismo muestreo que paramAtArcLength
  // (24 segmentos) para que el dasharray/dashoffset sea consistente.
  const totalLen = arcLengthApprox(p0, p1, p2);
  const drawnLen = totalLen * reveal;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={totalLen}
        strokeDashoffset={totalLen - drawnLen}
      />
      {!isStatic && <circle cx={tip.x} cy={tip.y} r={dotRadius} fill={color} />}
      {/* par completo: dos aletas simétricas; pez: una sola aleta */}
      <polygon
        points={half ? "0,0 -11,-4.5 -8,0" : "0,0 -11,-4.5 -11,4.5"}
        fill={color}
        opacity={headOpacity}
        transform={`translate(${tip.x},${tip.y}) rotate(${angle})`}
      />
    </g>
  );
}

function arcLengthApprox(p0: Point, p1: Point, p2: Point, samples = 24): number {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= samples; i++) {
    const pt = quadPoint(p0, p1, p2, i / samples);
    len += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  return len;
}
