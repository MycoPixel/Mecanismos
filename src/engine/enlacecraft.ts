/**
 * Convierte los dibujos de un mecanismo en un proyecto de EnlaceCraft, con
 * átomos, enlaces, pares libres, cargas y flechas editables, y arma el enlace
 * `#edit=` que lo abre en el editor. El dibujo viaja en el fragmento del URL:
 * no pasa por ningún servidor.
 */
import { buildDrawings, type Atom, type Bond, type Drawing, type Point } from './chem';
import { layout, UNIT, type Conventions, type Scene, type Side } from './geometry';
import { filmOf, sceneLabel } from './timeline';
import { tr } from '../i18n/strings';
import type { Lang, ReactionModule } from './types';

export const ENLACECRAFT_URL = 'https://enlacecraft.vercel.app/';

/** largo de enlace de EnlaceCraft */
const BOND = 42;
const K = BOND / UNIT;
/** Límite de EnlaceCraft para el texto que va en el enlace. */
export const MAX_TOKEN = 48_000;

/** El ángulo al centro del mayor hueco entre enlaces y su ancho. */
function openGap(angles: number[]): { center: number; width: number } {
  if (!angles.length) return { center: -Math.PI / 2, width: 2 * Math.PI };
  const sorted = [...angles].sort((a, b) => a - b);
  let best = { center: 0, width: -1 };
  sorted.forEach((a, i) => {
    const next = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + 2 * Math.PI;
    if (next - a > best.width) best = { center: a + (next - a) / 2, width: next - a };
  });
  return best;
}

/** Los átomos que EnlaceCraft no sabe completar van como texto: radicales y la base genérica. */
const asGroup = (atom: Atom) => atom.rad > 0 || atom.el === 'B' || Boolean(atom.group);

const RULES: Conventions = {
  // EnlaceCraft no escribe los carbonos que tienen enlaces
  show: (atom, neighbours) => atom.el !== 'C' || neighbours === 0 || asGroup(atom),
  // y decide de qué lado va el H mirando sólo los enlaces
  side(atom, angles): Side {
    const east = angles.some((a) => Math.cos(a) > 0.5);
    const west = angles.some((a) => Math.cos(a) < -0.5);
    if (asGroup(atom)) return angles.some((a) => Math.cos(a) > 0.3) ? 'left' : 'right';
    if (!(east && west)) return east ? 'left' : 'right';
    const { center } = openGap(angles);
    if (Math.abs(Math.cos(center)) >= Math.abs(Math.sin(center))) return Math.cos(center) < 0 ? 'left' : 'right';
    return Math.sin(center) < 0 ? 'up' : 'down';
  },
};

const DIGITS = '₀₁₂₃₄₅₆₇₈₉';

/** Texto de un átomo escrito como grupo (CH2, Cl, PPh3…). */
function groupLabel(atom: Atom, side: Side): string {
  if (atom.el === 'B') return 'B';
  const rest = atom.group ?? (atom.h ? `H${atom.h > 1 ? atom.h : ''}` : '');
  const plain = rest.replace(/[₀-₉]/g, (c) => String(DIGITS.indexOf(c)));
  return side === 'left' ? plain + atom.el : atom.el + plain;
}

const MAX_BONDS: Record<string, number> = { H: 1, C: 4, N: 4, O: 2, F: 1, Cl: 1, Br: 1, I: 1 };

/** El π a medio formar de un estado de transición se dibuja como doble punteado. */
const exportedOrder = (b: Bond) => (b.piPartial ? 2 : b.order);

/**
 * Un carbono sin otros carbonos vecinos (metano, halometanos) quedaría como una
 * raya suelta, porque EnlaceCraft no escribe los carbonos con enlaces: va como CH₃.
 */
function nameLoneCarbons(drawing: Drawing): Drawing {
  const element = new Map(drawing.atoms.map((a) => [a.id, a.el]));
  return {
    ...drawing,
    atoms: drawing.atoms.map((atom) => {
      if (atom.el !== 'C' || !atom.h || atom.group) return atom;
      const near = drawing.bonds.filter((b) => b.a === atom.id || b.b === atom.id).map((b) => (b.a === atom.id ? b.b : b.a));
      if (!near.length || near.some((id) => element.get(id) === 'C')) return atom;
      return { ...atom, group: atom.h > 1 ? `H${DIGITS[atom.h]}` : 'H' };
    }),
  };
}

interface Item {
  scene: Scene;
  label: string;
}

const round = (n: number) => Math.round(n * 10) / 10;
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Junta los dibujos en una sola hoja: en fila, unidos por flechas de reacción. */
export function buildProject(items: Item[], title: string) {
  const atoms: Record<string, object> = {};
  const bonds: Record<string, object> = {};
  const annotations: Record<string, object> = {};
  let serial = 0;
  const note = (data: object) => {
    const id = `mec-n${++serial}`;
    annotations[id] = { id, ...data };
  };
  const text = (content: string, cx: number, y: number, fontSize: number) => {
    const width = Math.ceil(content.length * fontSize * 0.6) + 12;
    note({ kind: 'text', x: round(cx - width / 2), y: round(y), width, height: Math.ceil(fontSize * 1.5), html: escapeHtml(content), fontSize });
  };

  // cada dibujo ocupa al menos lo que mide su rótulo, para que no se pisen
  const slot = (item: Item) => Math.max(item.scene.box[2] * K, item.label.length * 13 * 0.55);
  const GAP = 90;
  const ROW = 1100;
  const rows: Item[][] = [];
  let used = 0;
  for (const item of items) {
    const width = slot(item);
    if (!rows.length || used + GAP + width > ROW) {
      rows.push([item]);
      used = width;
    } else {
      rows[rows.length - 1].push(item);
      used += GAP + width;
    }
  }

  let top = 60;
  let index = 0;
  rows.forEach((row) => {
    const height = Math.max(...row.map((item) => item.scene.box[3] * K));
    let left = 60;
    for (const item of row) {
      const { scene, label } = item;
      const prefix = `mec-${index}-`;
      const [bx, by, bw, bh] = scene.box;
      const inset = (slot(item) - bw * K) / 2;
      const dx = left + inset - bx * K;
      const dy = top + (height - bh * K) / 2 - by * K;
      const at = (p: Point): Point => [round(p[0] * K + dx), round(p[1] * K + dy)];

      for (const la of scene.atoms.values()) {
        const { atom } = la;
        const [x, y] = at(la.p);
        const id = prefix + atom.id;
        const group = asGroup(atom);
        const out: Record<string, unknown> = { id, x, y, element: atom.el === 'B' ? 'C' : atom.el, charge: atom.q };
        if (group) out.group = groupLabel(atom, la.sideAt);
        // Las posiciones de pares y cargas son relativas al átomo.
        const offset = (p: Point) => ({ x: round((p[0] - la.p[0]) * K), y: round((p[1] - la.p[1]) * K) });
        const pairs = scene.pairs.filter((q) => q.atom === atom.id);
        if (pairs.length) {
          out.lonePairs = pairs.length;
          out.lonePairOffsets = pairs.map((q) => offset([(q.dots[0][0] + q.dots[1][0]) / 2, (q.dots[0][1] + q.dots[1][1]) / 2]));
        }
        const radical = scene.radicals.find((r) => r.atom === atom.id);
        if (radical) {
          out.radical = true;
          // EnlaceCraft guarda cuánto se movió el punto desde su lugar por defecto.
          const angles = scene.bonds
            .filter((b) => b.a === atom.id || b.b === atom.id)
            .map((b) => scene.atoms.get(b.a === atom.id ? b.b : b.a)!.p)
            .map((p) => Math.atan2(p[1] - la.p[1], p[0] - la.p[0]));
          const { center, width } = openGap(angles);
          const total = pairs.length + 1;
          const spread = total > 1 ? Math.min(55 * (total - 1), ((width * 180) / Math.PI) * 0.8) : 0;
          const angle = center + ((pairs.length / 2) * (total > 1 ? spread / (total - 1) : 0) * Math.PI) / 180;
          const to = offset(radical.dot);
          out.radicalOffsetX = round(to.x - 11 * Math.cos(angle));
          out.radicalOffsetY = round(to.y - 11 * Math.sin(angle));
        }
        const charge = scene.charges.find((c) => c.atom === atom.id);
        if (charge) {
          const shown = RULES.show(atom, scene.bonds.filter((b) => b.a === atom.id || b.b === atom.id).length);
          const chars = shown ? (group ? groupLabel(atom, la.sideAt).length : atom.el.length + (atom.h ? (atom.h > 1 ? 2 : 1) : 0)) : 0;
          const to = offset(charge.p);
          out.chargeOffsetX = round(to.x - 4 - (shown ? chars * 4 + 4 : 6));
          out.chargeOffsetY = round(to.y + 4.5 + 8);
        }
        // un estado de transición tiene, a propósito, átomos fuera de valencia
        const drawn = scene.bonds.reduce((n, b) => n + (b.a === atom.id || b.b === atom.id ? exportedOrder(b) : 0), atom.h);
        if (scene.ts && drawn > (MAX_BONDS[atom.el] ?? 8)) out.ignoreValence = true;
        atoms[id] = out;
      }

      scene.bonds.forEach((b, i) => {
        const id = `${prefix}b${i}`;
        const stereo = b.partial ? 'dashed' : b.piPartial ? 'dashedDouble' : b.style === 'wedge' ? 'wedge' : b.style === 'hash' ? 'dash' : 'none';
        bonds[id] = { id, a1: prefix + b.a, a2: prefix + b.b, order: exportedOrder(b), stereo, doubleSide: 'auto' };
      });

      for (const c of scene.deltas) {
        const [x, y] = at(c.p);
        text(c.text, x, y - 9, 11);
      }

      // Flechas en arco (`arc`), la misma curva que dibujamos aquí: basta con
      // los extremos y la altura, que EnlaceCraft guarda como el doble de la
      // distancia del punto medio a la recta.
      for (const arrow of scene.arrows) {
        const [p0, c1, c2, p3] = arrow.curve.map(at);
        const mid = [0, 1].map((i) => (p0[i] + 3 * c1[i] + 3 * c2[i] + p3[i]) / 8);
        const length = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) || 1;
        const bow =
          (2 * ((mid[0] - (p0[0] + p3[0]) / 2) * -(p3[1] - p0[1]) + (mid[1] - (p0[1] + p3[1]) / 2) * (p3[0] - p0[0]))) / length;
        note({
          kind: 'arrow',
          x1: p0[0], y1: p0[1], x2: p3[0], y2: p3[1],
          variant: bow >= 0 ? 'curved' : 'curvedReverse',
          curvature: round(Math.abs(bow)),
          arc: true,
          barb: arrow.half ? 'single' : 'full',
          headSize: 'small',
        });
      }

      if (scene.ts) text('‡', left + inset + bw * K - 6, top + (height - bh * K) / 2, 18);
      if (label) text(label, left + slot(item) / 2, top + height + 12, 13);

      index++;
      if (index < items.length) {
        const y = round(top + height / 2);
        const x1 = round(left + slot(item) + 18);
        note({ kind: 'arrow', x1, y1: y, x2: x1 + GAP - 36, y2: y, variant: 'forward' });
        if (scene.note) text(scene.note, x1 + (GAP - 36) / 2, y - 24, 12);
      }
      left += slot(item) + GAP;
    }
    top += height + 100;
  });

  return {
    version: 2,
    activeTabId: 'mec-tab',
    tabs: [
      {
        id: 'mec-tab',
        title,
        molecule: { atoms, bonds, hapticBonds: {}, aromaticRingDisplays: {} },
        annotations,
        view: { scale: 1, tx: 0, ty: 0 },
      },
    ],
  };
}

export function editUrl(project: object): string {
  let binary = '';
  for (const byte of new TextEncoder().encode(JSON.stringify(project))) binary += String.fromCharCode(byte);
  // "u." = sin comprimir, el mismo formato de los enlaces para compartir de EnlaceCraft
  return `${ENLACECRAFT_URL}#edit=u.${btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

const plainTitle = (html: string) => html.replace(/<[^>]+>/g, '');

/** Los dibujos que cuentan el mecanismo: con flechas, estados de transición y producto. */
function mainDrawings(reaction: ReactionModule): number[] {
  const { scenes } = filmOf(reaction.mechanism);
  return scenes.map((_, d) => d).filter((d) => scenes[d].arrows.length > 0 || scenes[d].ts || d === scenes.length - 1);
}

function sceneItems(reaction: ReactionModule, lang: Lang, only?: number): Item[] {
  const scenes = buildDrawings(reaction.mechanism).map((d) => layout(nameLoneCarbons(d), RULES));
  const wanted = only === undefined ? mainDrawings(reaction) : [only];
  return wanted.map((d) => ({ scene: scenes[d], label: sceneLabel(reaction.steps, scenes.length, d, lang) }));
}

/** Enlace al mecanismo completo, o sólo al dibujo `only`. */
export function enlaceCraftLink(reaction: ReactionModule, lang: Lang, only?: number): string {
  return editUrl(buildProject(sceneItems(reaction, lang, only), plainTitle(reaction.tabLabel[lang])));
}

/** Lo que se puede abrir: el mecanismo completo o uno de sus dibujos. */
export function enlaceCraftChoices(reaction: ReactionModule, lang: Lang): { label: string; href: string }[] {
  const { scenes } = filmOf(reaction.mechanism);
  return [
    { label: tr('wholeMechanism', lang), href: enlaceCraftLink(reaction, lang) },
    ...mainDrawings(reaction).map((d, i) => ({
      label: `${i + 1}. ${sceneLabel(reaction.steps, scenes.length, d, lang)}`,
      href: enlaceCraftLink(reaction, lang, d),
    })),
  ];
}
