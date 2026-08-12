interface LonePairProps {
  /** Centro del átomo dueño del par. */
  cx: number;
  cy: number;
  /** Dirección (no normalizada) desde el átomo hacia donde apunta el par libre. */
  dx: number;
  dy: number;
  color: string;
  opacity: number;
}

/** Dibuja un par libre como dos puntos, perpendiculares a la dirección dada. */
export function LonePair({ cx, cy, dx, dy, color, opacity }: LonePairProps) {
  if (opacity <= 0.01) return null;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const baseX = cx + dx;
  const baseY = cy + dy;
  const sep = 5;
  return (
    <g opacity={opacity}>
      <circle cx={baseX + px * sep} cy={baseY + py * sep} r={2.6} fill={color} />
      <circle cx={baseX - px * sep} cy={baseY - py * sep} r={2.6} fill={color} />
    </g>
  );
}
