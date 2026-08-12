import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Sustrato: 2-bromobutano, CH3–CHBr–CH2–CH3.
// Ca = carbono alfa (C2, lleva el Br); Cb = carbono beta (C3, lleva el Hβ
// que se elimina). El H propio de Ca (por valencia) se deja implícito,
// como es convención en fórmulas esqueléticas — no participa del mecanismo.
const Ca = { x: 340, y: 260 };
const Cb = { x: 520, y: 260 };
const C1 = { x: 230, y: 185 }; // metilo terminal sobre Ca (C1)
const C4 = { x: 630, y: 185 }; // metilo terminal sobre Cb (C4)

const BR_NEAR = { x: 340, y: 145 };
const BR_FAR = { x: 340, y: 20 };
const HB_NEAR = { x: 520, y: 375 }; // posición del Hβ mientras sigue unido a Cb
const HSTAY = { x: 600, y: 330 }; // el otro H de Cb, que no participa y se queda

const BASE_FAR = { x: 800, y: 440 };
const BASE_CONTACT = { x: 565, y: 415 };
const BASE_AWAY = lerp2(BASE_CONTACT, { x: 830, y: 470 }, 0.55);

function lerp2(a: { x: number; y: number }, b: { x: number; y: number }, f: number) {
  return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) };
}

export function MoleculeView({ t }: MoleculeViewProps) {
  // ---- geometría de partida: anti-periplanar ----
  // Br sale de Ca con cuña sólida (hacia el observador) y Hβ sale de Cb con
  // cuña discontinua (hacia atrás): en la conformación extendida que se
  // dibuja acá, eso los coloca en lados opuestos del eje Ca–Cb, es decir,
  // anti-periplanares — la geometría que exige el mecanismo E2.
  const stereoOpacity = 1 - smoothstep(clamp((t - 0.26) / 0.12, 0, 1));

  // ---- la base se aproxima al Hβ ----
  const approachProg = smoothstep(clamp((t - 0.04) / 0.34, 0, 1)); // 0.04 → 0.38
  const grabProg = smoothstep(clamp((t - 0.4) / 0.14, 0, 1)); // 0.40 → 0.54: toma el H
  const retreatProg = smoothstep(clamp((t - 0.54) / 0.34, 0, 1)); // 0.54 → 0.88: se retira

  const stage1 = lerp2(BASE_FAR, BASE_CONTACT, approachProg);
  const Bx = lerp(stage1.x, BASE_AWAY.x, retreatProg);
  const By = lerp(stage1.y, BASE_AWAY.y, retreatProg);

  const baseVis = smoothstep(clamp((t - 0.16) / 0.14, 0, 1));
  const baseChargeOpacity = baseVis * (1 - smoothstep(clamp((t - 0.5) / 0.08, 0, 1)));

  const hAttachOffset = { dx: -12, dy: -10 };
  const Hcur = {
    x: lerp(HB_NEAR.x, Bx + hAttachOffset.dx, grabProg),
    y: lerp(HB_NEAR.y, By + hAttachOffset.dy, grabProg),
  };
  const sigmaCHOpacity = 1 - grabProg;
  const baseHBondOpacity = grabProg;

  // ---- el Br se va, al mismo tiempo que el Hβ (mecanismo concertado) ----
  const brProg = smoothstep(clamp((t - 0.4) / 0.46, 0, 1)); // 0.40 → 0.86
  const Brx = BR_NEAR.x;
  const Bry = lerp(BR_NEAR.y, BR_FAR.y, brProg);
  const brBondOpacity = Math.max(0, 1 - brProg * 1.8);
  const brChargeOpacity = smoothstep(clamp((brProg - 0.5) / 0.4, 0, 1));

  // ---- se forma el enlace π (doble enlace C=C) ----
  const piProg = smoothstep(clamp((t - 0.42) / 0.4, 0, 1)); // 0.42 → 0.82
  const dirX = Cb.x - Ca.x;
  const dirY = Cb.y - Ca.y;
  const dirLen = Math.hypot(dirX, dirY) || 1;
  const perpX = (-dirY / dirLen) * 8;
  const perpY = (dirX / dirLen) * 8;

  // ---- las tres flechas, todas en la MISMA ventana temporal: concertado ----
  const arrowWindow: [number, number] = [0.4, 0.58];
  const arrowProg = clamp((t - arrowWindow[0]) / (arrowWindow[1] - arrowWindow[0]), 0, 1);
  const showArrows = t >= arrowWindow[0] - 0.02 && t < 0.66;

  return (
    <svg viewBox="0 0 900 460" xmlns="http://www.w3.org/2000/svg">
      {/* cadena principal */}
      <line x1={C1.x} y1={C1.y} x2={Ca.x} y2={Ca.y} stroke="var(--bond)" strokeWidth={3} />
      <line x1={Ca.x} y1={Ca.y} x2={Cb.x} y2={Cb.y} stroke="var(--bond)" strokeWidth={3} />
      <line x1={Cb.x} y1={Cb.y} x2={C4.x} y2={C4.y} stroke="var(--bond)" strokeWidth={3} />
      {/* segunda línea del doble enlace C=C, aparece al formarse el π */}
      <line
        x1={Ca.x + perpX}
        y1={Ca.y + perpY}
        x2={Cb.x + perpX}
        y2={Cb.y + perpY}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={piProg}
      />

      {/* enlace Ca–Br (se rompe) */}
      <line x1={Ca.x} y1={Ca.y} x2={Brx} y2={Bry} stroke="var(--bond)" strokeWidth={3} opacity={brBondOpacity} />
      {/* enlace Cb–Hstay (no participa) */}
      <line x1={Cb.x} y1={Cb.y} x2={HSTAY.x} y2={HSTAY.y} stroke="var(--bond)" strokeWidth={2.5} />
      {/* enlace Cb–Hβ (se rompe); primero unido a Cb, luego a la base */}
      <line x1={Cb.x} y1={Cb.y} x2={Hcur.x} y2={Hcur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={sigmaCHOpacity} />
      <line x1={Bx} y1={By} x2={Hcur.x} y2={Hcur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={baseHBondOpacity} />

      {/* cuña sólida Ca→Br: indica que Br apunta hacia el observador */}
      <polygon
        points={`${Ca.x},${Ca.y - 24} ${BR_NEAR.x - 8},${BR_NEAR.y + 16} ${BR_NEAR.x + 8},${BR_NEAR.y + 16}`}
        fill="var(--bond)"
        opacity={stereoOpacity}
      />
      {/* cuña discontinua Cb→Hβ: indica que Hβ apunta hacia atrás (anti a Br) */}
      {[0, 1, 2, 3, 4].map((i) => {
        const f = i / 4;
        const y = lerp(Cb.y + 22, HB_NEAR.y - 14, f);
        const w = lerp(3, 15, f);
        return (
          <line
            key={i}
            x1={Cb.x - w}
            y1={y}
            x2={Cb.x + w}
            y2={y}
            stroke="var(--bond)"
            strokeWidth={2.5}
            opacity={stereoOpacity}
          />
        );
      })}

      {/* pares libres del bromo */}
      <LonePair cx={Brx} cy={Bry} dx={0} dy={-30} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={0} dy={30} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={-32} dy={0} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={32} dy={0} color="var(--e-out)" opacity={brChargeOpacity} />

      {/* las tres flechas concertadas — misma ventana temporal, nunca secuenciales */}
      {showArrows && (
        <>
          {/* Arrow 1: par libre de la base → Hβ */}
          <CurvedArrow
            p0={{ x: BASE_CONTACT.x - 15, y: BASE_CONTACT.y - 15 }}
            p1={{ x: (BASE_CONTACT.x - 15 + HB_NEAR.x + 10) / 2, y: Math.min(BASE_CONTACT.y - 15, HB_NEAR.y - 12) - 30 }}
            p2={{ x: HB_NEAR.x + 10, y: HB_NEAR.y - 12 }}
            progress={arrowProg}
            color="var(--e-in)"
          />
          {/* Arrow 2: enlace Cb–H → enlace Ca–Cb (forma el π) */}
          <CurvedArrow
            p0={{ x: (Cb.x + HB_NEAR.x) / 2, y: (Cb.y + HB_NEAR.y) / 2 }}
            p1={{ x: (Cb.x + Ca.x) / 2 + 20, y: Ca.y - 50 }}
            p2={{ x: (Ca.x + Cb.x) / 2, y: Ca.y - 10 }}
            progress={arrowProg}
            color="var(--e-in)"
          />
          {/* Arrow 3: enlace Ca–Br → Br */}
          <CurvedArrow
            p0={{ x: Ca.x + 10, y: Ca.y - 30 }}
            p1={{ x: (Ca.x + 10 + BR_NEAR.x - 10) / 2 - 30, y: (Ca.y - 30 + BR_NEAR.y + 18) / 2 }}
            p2={{ x: BR_NEAR.x - 10, y: BR_NEAR.y + 18 }}
            progress={arrowProg}
            color="var(--e-out)"
          />
        </>
      )}

      {/* átomos: metilos terminales */}
      <circle cx={C1.x} cy={C1.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C1.x} y={C1.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
        CH₃
      </text>
      <circle cx={C4.x} cy={C4.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C4.x} y={C4.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
        CH₃
      </text>

      {/* Ca (carbono alfa) */}
      <circle cx={Ca.x} cy={Ca.y} r={16} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={Ca.x} y={Ca.y} dy={4.5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={12}>
        C
      </text>

      {/* Cb (carbono beta) */}
      <circle cx={Cb.x} cy={Cb.y} r={16} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={Cb.x} y={Cb.y} dy={4.5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={12}>
        C
      </text>

      {/* H que se queda en Cb */}
      <circle cx={HSTAY.x} cy={HSTAY.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={HSTAY.x} y={HSTAY.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
        H
      </text>

      {/* Hβ: primero unido a Cb (anti al Br), después viaja con la base */}
      <circle cx={Hcur.x} cy={Hcur.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={Hcur.x} y={Hcur.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
        H
      </text>
      <text x={Hcur.x} y={Hcur.y - 16} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={600} fontSize={9} fill="var(--text-dim)" opacity={stereoOpacity}>
        β
      </text>

      {/* Br */}
      <circle cx={Brx} cy={Bry} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
      <text x={Brx} y={Bry} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        Br
      </text>
      <text x={Brx + 32} y={Bry - 4} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brChargeOpacity}>
        –
      </text>

      {/* base genérica :B, se detiene cerca del Hβ, no entra a la molécula */}
      <circle cx={Bx} cy={By} r={17} fill="var(--base)" stroke="var(--base-stroke)" strokeWidth={2} opacity={baseVis} />
      <text x={Bx} y={By} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={12} opacity={baseVis}>
        B
      </text>
      <text x={Bx - 30} y={By + 6} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={baseChargeOpacity}>
        –
      </text>
    </svg>
  );
}
