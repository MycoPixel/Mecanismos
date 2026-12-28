/**
 * Las estructuras y flechas de cada reacción (ver la notación en engine/chem.ts).
 * Posiciones en longitudes de enlace, con y hacia abajo. Sólo se escribe la
 * molécula de partida: las demás salen de aplicar las flechas.
 */
import type { AtomSpec, Mechanism, Point } from '../engine/chem';

type Extra = Omit<AtomSpec, 'el' | 'at'>;
const atom = (el: string) => (x: number, y: number, extra: Extra = {}): AtomSpec => ({ el, at: [x, y] as Point, ...extra });
const C = atom('C');
const H = atom('H');
const O = atom('O');
const N = atom('N');
const Br = atom('Br');
const Cl = atom('Cl');
const Mg = atom('Mg');
const P = atom('P');
const Base = atom('B');

export const sn2: Mechanism = {
  atoms: {
    o: O(0.5, 0, { h: 1, q: -1 }),
    c: C(3, 0, { label: true }),
    br: Br(4.3, 0),
    h1: H(2.6, -0.95),
    h2: H(2.4, 0.95),
    h3: H(3.25, 0.95),
  },
  bonds: ['c-br', 'c-h1', 'c<h2', 'c:h3'],
  stages: [
    { arrows: ['o>c|0.6', 'c-br>br'] },
    {
      ts: { partial: [['o', 'c'], ['c', 'br']], delta: { o: 'δ−', br: 'δ−' } },
      move: { o: [1.15, 0], c: [2.8, 0], br: [4.45, 0], h1: [2.8, -1.1], h2: [2.3, 0.9], h3: [3.3, 0.9] },
    },
    {
      move: { o: [1.2, 0], c: [2.5, 0], br: [4.6, 0], h1: [2.85, -0.95], h2: [3.25, 0.62], h3: [2.45, 1.05] },
    },
  ],
};

export const sn1: Mechanism = {
  atoms: {
    c: C(2.3, 0),
    br: Br(3.6, 0),
    m1: C(1.8, -0.9, { h: 3 }),
    m2: C(1.15, 0.2, { h: 3 }),
    m3: C(2.2, 1.15, { h: 3 }),
  },
  bonds: ['c-br', 'c-m1', 'c<m2', 'c:m3'],
  stages: [
    { arrows: ['c-br>br'] },
    {
      add: { atoms: { o: O(-0.4, 0, { h: 1, q: -1 }) } },
      move: { br: [4.6, 0], m1: [2.3, -1.15], m2: [1.3, 0.6], m3: [3.3, 0.6] },
      restyle: ['c-m2', 'c-m3'],
      arrows: ['o>c'],
    },
    {
      move: { o: [1.1, 0], br: [4.6, 0], m1: [2.8, -0.9], m2: [3.45, 0.2], m3: [2.4, 1.15] },
      restyle: ['c<m2', 'c:m3'],
    },
  ],
};

export const snar: Mechanism = {
  atoms: {
    c1: C(1, 0), c2: C(0.5, -0.87, { h: 1 }), c3: C(-0.5, -0.87, { h: 1 }),
    c4: C(-1, 0), c5: C(-0.5, 0.87, { h: 1 }), c6: C(0.5, 0.87, { h: 1 }),
    br: Br(2.3, 0),
    n: N(-2.1, 0, { q: 1 }),
    oa: O(-2.65, -0.95),
    ob: O(-2.65, 0.95, { q: -1 }),
    o: O(2.3, 1.75, { h: 1, q: -1 }),
  },
  bonds: ['c1=c2', 'c2-c3', 'c3=c4', 'c4-c5', 'c5=c6', 'c6-c1', 'c1-br', 'c4-n', 'n=oa', 'n-ob'],
  stages: [
    { arrows: ['o>c1', 'c1=c2>c2-c3', 'c3=c4>c4'] },
    { move: { br: [1.9, -0.95], o: [1.95, 0.9] }, arrows: ['c4>c4-c3', 'c3=c2>c2-c1', 'c1-br>br'] },
    { move: { br: [3.2, -0.2], o: [2.25, 0] } },
  ],
};

export const sapon: Mechanism = {
  atoms: {
    c: C(0, 0),
    o1: O(0, -1.15),
    me: C(-0.95, 0.55, { h: 3 }),
    o2: O(0.95, 0.55),
    e1: C(1.9, 0, { h: 2 }),
    e2: C(2.85, 0.55, { h: 3 }),
    o: O(1.9, -1.15, { q: -1 }),
    hx: H(2.8, -1.5),
  },
  bonds: ['c=o1', 'c-me', 'c-o2', 'o2-e1', 'e1-e2', 'o-hx'],
  stages: [
    { arrows: ['o>c', 'c=o1>o1'] },
    {
      move: { o: [1.15, -0.35], hx: [2.05, -0.75], o2: [0.55, 0.95], e1: [1.55, 1.15], e2: [2.45, 0.65] },
      arrows: ['o1>o1-c', 'c-o2>o2'],
    },
    {
      move: { o1: [0, -1.15], o: [1, 0.35], hx: [1.95, 0.05], o2: [3.2, 0.35], e1: [4.15, 0.9], e2: [5.1, 0.35] },
      arrows: ['o2>hx', 'o-hx>o'],
    },
    { move: { hx: [2.45, -0.35] } },
  ],
};

export const e1: Mechanism = {
  atoms: {
    c: C(2.3, 0),
    br: Br(3.6, 0),
    m1: C(2.55, -1.1, { h: 3 }),
    m3: C(2.3, 1.15, { h: 3 }),
    cb: C(1.15, -0.2, { h: 2, label: true }),
    hb: H(0.65, -1.1),
  },
  bonds: ['c-br', 'c-m1', 'c:m3', 'c<cb', 'cb-hb'],
  stages: [
    { arrows: ['c-br>br'] },
    {
      add: { atoms: { b: Base(-1.5, -0.6, { q: -1 }) } },
      move: { br: [4.5, 0], m1: [2.95, -1], m3: [2.95, 1], cb: [1.15, 0], hb: [0.5, -0.85] },
      restyle: ['c-cb', 'c-m3'],
      arrows: ['b>hb', 'cb-hb>cb-c'],
    },
    { move: { b: [-1.6, -0.9], hb: [-0.65, -0.9] }, add: { atoms: {} } },
  ],
};

export const e1cb: Mechanism = {
  atoms: {
    c1: C(0, 0, { h: 3 }),
    c2: C(0.95, -0.55),
    o: O(0.95, -1.65),
    c3: C(1.9, 0, { h: 1, label: true }),
    hx: H(1.9, 1.1),
    c4: C(2.85, -0.55, { h: 2, label: true }),
    br: Br(4.05, 0),
    b: Base(0.3, 1.9, { q: -1 }),
  },
  bonds: ['c1-c2', 'c2=o', 'c2-c3', 'c3-hx', 'c3-c4', 'c4-br'],
  stages: [
    { arrows: ['b>hx', 'c3-hx>c3'] },
    { move: { b: [0.3, 1.9], hx: [1.25, 1.9] }, arrows: ['c3>c3-c4', 'c4-br>br'] },
    { move: { br: [4.5, 0.2] } },
  ],
};

export const e2: Mechanism = {
  atoms: {
    c: C(1.6, 0),
    cb: C(0.4, 0, { h: 2, label: true }),
    br: Br(2.3, 1.15),
    hb: H(-0.25, -1.05),
    m1: C(2.3, -1.05, { h: 3 }),
    m2: C(2.85, -0.1, { h: 3 }),
    b: Base(-2.1, -2, { q: -1 }),
  },
  bonds: ['c-cb', 'c-br', 'cb-hb', 'c<m1', 'c:m2'],
  stages: [
    {},
    { move: { b: [-1.45, -1.7] }, arrows: ['b>hb', 'cb-hb>cb-c', 'c-br>br'] },
    {
      ts: { partial: [['b', 'hb'], ['cb', 'hb'], ['c', 'br']], pi: [['c', 'cb']], delta: { b: 'δ−', br: 'δ−' } },
      move: { b: [-1.55, -1.75], hb: [-0.5, -1.2], br: [2.55, 1.45] },
    },
    {
      move: { b: [-1.9, -1.8], hb: [-0.95, -1.5], br: [3.1, 1.9], m1: [2.25, -1], m2: [2.25, 1] },
      restyle: ['c-m1', 'c-m2'],
    },
  ],
};

export const grignard: Mechanism = {
  atoms: {
    c: C(0, 0),
    o: O(0, -1.15),
    m1: C(-0.75, 0.9, { h: 3 }),
    m2: C(0.95, 0.55, { h: 3 }),
    mc: C(-2.1, -0.1, { h: 3, q: -1 }),
    mg: Mg(-3.4, -0.1, { q: 1 }),
    br: Br(-4.5, -0.1),
  },
  bonds: ['c=o', 'c-m1', 'c-m2', 'mg-br'],
  stages: [
    { arrows: ['mc>c', 'c=o>o'] },
    {
      add: { atoms: { hw: H(1.15, -1.7), w: O(2.15, -1.9, { h: 1 }) }, bonds: ['hw-w'] },
      move: { mc: [-1.2, 0], mg: [-1.55, -1.35], br: [-2.7, -1.35] },
      arrows: ['o>hw', 'w-hw>w'],
      note: 'H₂O',
    },
    { move: { hw: [0.9, -1.5], w: [2.4, -1.9] } },
  ],
};

export const hbr: Mechanism = {
  atoms: {
    c1: C(0, 0, { h: 2, label: true }),
    c2: C(1.15, 0, { h: 1, label: true }),
    c3: C(2.3, 0, { h: 3 }),
    hx: H(0, -1.65),
    br: Br(-1.3, -1.65),
  },
  bonds: ['c1=c2', 'c2-c3', 'hx-br'],
  stages: [
    { arrows: ['c1=c2>c1-hx', 'hx-br>br'] },
    { move: { hx: [-0.85, -0.7], br: [1.15, -2] }, arrows: ['br>c2'] },
    { move: { br: [1.15, -1.3] } },
  ],
};

export const bromonium: Mechanism = {
  atoms: {
    c1: C(0, 0, { h: 2, label: true }),
    c2: C(1.3, 0, { h: 1, label: true }),
    c3: C(2.35, 0.55, { h: 3 }),
    br1: Br(0.65, -1.55),
    br2: Br(0.65, -2.95),
  },
  bonds: ['c1=c2', 'c2-c3', 'br1-br2'],
  stages: [
    { arrows: ['c1=c2>c2~br1', 'br1>c1', 'br1-br2>br2'] },
    { move: { br1: [0.65, -1.05], br2: [2.2, 1.5], c3: [2.45, -0.3] }, arrows: ['br2>c2', 'c2-br1>br1'] },
    {
      move: { br1: [-0.65, -1.05], br2: [1.95, 1.15], c3: [2.1, -0.95] },
      restyle: ['c1<br1', 'c2:br2'],
    },
  ],
};

export const eas: Mechanism = {
  atoms: {
    c1: C(1, 0), c2: C(0.5, -0.87, { h: 1 }), c3: C(-0.5, -0.87, { h: 1 }),
    c4: C(-1, 0, { h: 1 }), c5: C(-0.5, 0.87, { h: 1 }), c6: C(0.5, 0.87, { h: 1 }),
    hx: H(1.6, -0.85),
    n: N(3, 0, { q: 1 }),
    oa: O(3, -1.25),
    ob: O(3, 1.25),
  },
  bonds: ['c1=c2', 'c2-c3', 'c3=c4', 'c4-c5', 'c5=c6', 'c6-c1', 'c1-hx', 'n=oa', 'n=ob'],
  stages: [
    { arrows: ['c2=c1>c1-n|1', 'n=oa>oa', 'c3=c4>c3-c2'] },
    {
      add: { atoms: { w: O(3.2, -1.9, { h: 2 }) } },
      move: { n: [2.15, 0.55], oa: [3.25, 0.25], ob: [2.15, 1.75] },
      arrows: ['w>hx', 'c3=c2>c3-c4', 'c1-hx>c1-c2'],
    },
    { move: { n: [2.2, 0], oa: [2.8, -0.95], ob: [2.8, 0.95], hx: [4, -0.3], w: [5, -0.3] } },
  ],
};

export const aldol: Mechanism = {
  atoms: {
    ca: C(0, 0, { h: 2, label: true }),
    cb: C(1.1, -0.55, { h: 1, label: true }),
    o1: O(1.1, -1.75),
    hx: H(-0.45, 1.05),
    o: O(-1.55, 1.3, { h: 1, q: -1 }),
    cc: C(3.5, 0, { h: 1, label: true }),
    o2: O(3.5, -1.2),
    cd: C(4.6, 0.55, { h: 3 }),
  },
  bonds: ['ca-cb', 'cb=o1', 'ca-hx', 'cc=o2', 'cc-cd'],
  stages: [
    { arrows: ['o>hx', 'ca-hx>ca-cb', 'cb=o1>o1'] },
    {
      move: { hx: [-1.05, 2.05], o: [-2.05, 1.6], cc: [2.6, 0.55], o2: [2.6, -0.65], cd: [3.7, 1.1] },
      arrows: ['o1>o1-cb', 'ca=cb>ca~cc', 'cc=o2>o2'],
    },
    {
      move: { ca: [2.05, 0], cc: [3.2, -0.55], o2: [3.2, -1.75], cd: [4.25, 0], hx: [4.3, -2.2], o: [5.35, -2.2] },
      arrows: ['o2>hx', 'o-hx>o'],
    },
    { move: { hx: [2.35, -2.35], o: [5.3, -2.2] } },
  ],
};

export const michael: Mechanism = {
  atoms: {
    c3: C(-2.3, 0.55, { h: 3 }),
    c2: C(-1.35, 0),
    o1: O(-1.35, -1.15),
    c1: C(-0.4, 0.55, { h: 2, q: -1 }),
    c4: C(1.4, 0.55, { h: 2 }),
    c5: C(2.35, 0, { h: 1 }),
    c6: C(3.3, 0.55),
    o2: O(3.3, 1.75),
    c7: C(4.25, 0, { h: 3 }),
  },
  bonds: ['c3-c2', 'c2=o1', 'c2-c1', 'c4=c5', 'c5-c6', 'c6=o2', 'c6-c7'],
  stages: [
    { arrows: ['c1>c4', 'c4=c5>c5-c6', 'c6=o2>o2'] },
    {
      add: { atoms: { hw: H(0.9, -1), w: O(0, -1.55, { h: 1 }) }, bonds: ['hw-w'] },
      move: { c1: [-0.4, 0.55], c4: [0.55, 0], c5: [1.5, 0.55], c6: [2.45, 0], o2: [2.45, -1.15], c7: [3.4, 0.55] },
      arrows: ['o2>o2-c6', 'c5=c6>c5-hw|-1', 'w-hw>w'],
    },
    { move: { hw: [1.5, 1.65], w: [0.4, -1.8] } },
  ],
};

export const imina: Mechanism = {
  atoms: {
    c: C(0, 0, { h: 1, label: true }),
    me: C(-1, 0.65, { h: 3 }),
    o: O(0, -1.2),
    n: N(2.1, 0),
    h1: H(2.1, -1.05),
    h2: H(2.1, 1.05),
    mn: C(3.25, 0, { h: 3 }),
  },
  bonds: ['c-me', 'c=o', 'n-h1', 'n-h2', 'n-mn'],
  stages: [
    { arrows: ['n>c', 'c=o>o'] },
    { move: { n: [1.3, 0], h1: [1.3, -1.15], h2: [1.3, 1.15], mn: [2.45, 0] }, arrows: ['o>h1', 'n-h1>n'] },
    {
      add: { atoms: { hp: H(-1.1, -1.75), w: O(-2.15, -2.1, { h: 2, q: 1 }) }, bonds: ['hp-w'] },
      move: { h1: [0.85, -1.85] },
      arrows: ['o>hp', 'hp-w>w'],
    },
    { move: { hp: [-1.05, -1.6], w: [-2.4, -2.3] }, arrows: ['n>n-c', 'c-o>o'], note: '−H₂O' },
    {
      remove: ['w'],
      move: { o: [0.55, 2.3], h1: [-0.45, 2.3], hp: [0.55, 3.35], h2: [1.3, 1.15] },
      arrows: ['o>h2', 'n-h2>n'],
      note: '−H⁺',
    },
    { move: { h2: [1.15, 1.55], o: [0.45, 2.3] } },
  ],
};

export const wittig: Mechanism = {
  atoms: {
    c: C(0, 0, { h: 1, label: true }),
    me: C(-1, 0.65, { h: 3 }),
    o: O(0, -1.25),
    c2: C(1.95, 0.1, { h: 2, q: -1 }),
    p: P(3.35, 0.1, { h: 3, group: 'Ph₃', q: 1 }),
  },
  bonds: ['c-me', 'c=o', 'c2-p'],
  stages: [
    { arrows: ['c2>c', 'c=o>o'] },
    { move: { c2: [1.4, 0], p: [1.4, -1.35] }, arrows: ['o>p'] },
    { move: { o: [0, -1.35] }, arrows: ['c-o>o~p|0.55', 'p-c2>c2~c|0.55'] },
    { move: { o: [0.2, -1.6], p: [1.6, -1.6], c: [0, 0], c2: [1.4, 0] } },
  ],
};

export const dielsalder: Mechanism = {
  atoms: {
    c1: C(0.87, -1.5, { h: 2 }), c2: C(0, -1, { h: 1 }), c3: C(0, 0, { h: 1 }), c4: C(-0.87, 0.5, { h: 2 }),
    c5: C(2.6, 0, { h: 2 }), c6: C(2.6, -1, { h: 2 }),
  },
  bonds: ['c1=c2', 'c2-c3', 'c3=c4', 'c5=c6'],
  stages: [
    {},
    { move: { c4: [0.87, 0.5] }, arrows: ['c1=c2>c1~c6', 'c5=c6>c5~c4', 'c3=c4>c3~c2'], note: 'Δ' },
    { move: { c5: [1.74, 0], c6: [1.74, -1] } },
  ],
};

export const radical: Mechanism = {
  atoms: {
    cl1: Cl(0, 0),
    cl2: Cl(1.4, 0),
    hx: H(3.1, 0),
    c: C(4.2, 0, { h: 3 }),
  },
  bonds: ['cl1-cl2', 'hx-c'],
  stages: [
    { arrows: ['cl1-cl2>cl1.', 'cl1-cl2>cl2.'], note: 'hν' },
    { move: { cl1: [1.2, 0], cl2: [0.2, -1.6] }, arrows: ['cl1.>cl1~hx', 'hx-c.>cl1~hx', 'hx-c>c.'] },
    {
      remove: ['cl2'],
      add: { atoms: { cl3: Cl(5.3, 0), cl4: Cl(6.7, 0) }, bonds: ['cl3-cl4'] },
      move: { cl1: [0.9, 0], hx: [2.1, 0], c: [3.8, 0] },
      arrows: ['c.>c~cl3', 'cl3-cl4.>c~cl3', 'cl3-cl4>cl4.'],
    },
    { move: { cl3: [4.95, 0], cl4: [6.7, 0] } },
  ],
};

export const MECHANISMS = {
  sn2, sn1, snar, sapon, e1, e1cb, e2, grignard, hbr, bromonium, eas, aldol, michael, imina, wittig, dielsalder, radical,
};
