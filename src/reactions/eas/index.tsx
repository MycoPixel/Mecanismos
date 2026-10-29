import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Dos barreras con el ion arenio como valle real. La adición del electrófilo
// (romper la aromaticidad) es el paso lento y controlante; la desprotonación
// es más rápida porque recuperar la aromaticidad empuja. El balance global es
// exotérmico: se rompió un π del anillo pero se formó C–N y volvió el π, y el
// nitro queda estabilizado por resonancia.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  // La adición del electrófilo: primera barrera, la más alta.
  [0.3, 1.0],
  // El ion arenio: mínimo real, claramente por encima de los reactivos
  // (perder aromaticidad cuesta caro — más que en SNAr, donde el anión
  // de Meisenheimer queda más abajo por la carga en el oxígeno).
  [0.55, 0.55],
  // La desprotonación: barrera más baja.
  [0.78, 0.72],
  // Productos un poco por debajo.
  [1.0, -0.15],
];

const curve = profileCurve(PROFILE);

export const eas: ReactionModule = {
  key: 'eas',
  tabLabel: { en: 'EAS · nitration', es: 'SEAr · nitración' },
  title: {
    en: 'Electrophilic aromatic substitution: nitration of benzene',
    es: 'Sustitución aromática electrófila: nitración del benceno',
  },
  equation: {
    en: 'C<sub>6</sub>H<sub>6</sub> + NO<sub>2</sub><sup>+</sup> &nbsp;→&nbsp; <b>arenium ion</b> &nbsp;→&nbsp; C<sub>6</sub>H<sub>5</sub>–NO<sub>2</sub> + H<sub>3</sub>O<sup>+</sup>',
    es: 'C<sub>6</sub>H<sub>6</sub> + NO<sub>2</sub><sup>+</sup> &nbsp;→&nbsp; <b>ion arenio</b> &nbsp;→&nbsp; C<sub>6</sub>H<sub>5</sub>–NO<sub>2</sub> + H<sub>3</sub>O<sup>+</sup>',
  },
  summary: {
    en: 'The ring\'s π bond attacks the nitronium ion, aromaticity breaks to form the arenium intermediate, and losing the proton restores it. The H is what gets substituted.',
    es: 'El enlace π del anillo ataca al ion nitronio, la aromaticidad se rompe formando el ion arenio y al perder el protón se restaura. Lo que se sustituye es el H.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.04,
      label: { en: 'The electrophile, ready', es: 'El electrófilo, listo' },
      desc: {
        en: 'Benzene and the nitronium ion, NO₂⁺ — linear, O=N⁺=O, with the positive charge on the nitrogen. The nitronium is generated in situ by the acid mixture: H₂SO₄ protonates the OH of nitric acid, water leaves, and NO₂⁺ remains. Benzene has no lone pair and no leaving group: its nucleophile is the π cloud itself, and the first thing that has to happen is that the ring pays the price of using it — losing aromaticity.',
        es: 'Benceno e ion nitronio, NO₂⁺ — lineal, O=N⁺=O, con la carga positiva sobre el nitrógeno. El nitronio se genera in situ con la mezcla ácida: el H₂SO₄ protona el OH del ácido nítrico, el agua se va y queda el NO₂⁺. El benceno no tiene par libre ni grupo saliente: su nucleófilo es la propia nube π, y lo primero que tiene que pasar es que el anillo pague el precio de usarla — perder la aromaticidad.',
      },
    },
    {
      t: 0.14,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.44,
      label: { en: 'The ring attacks the nitrogen', es: 'El anillo ataca al nitrógeno' },
      desc: {
        en: 'Three arrows, one concerted step. The π pair of one C=C bond attacks the nitrogen — but nitrogen already has an octet, so one of its N=O π pairs has to leave for an oxygen at the same instant (that is the second arrow). And because the attacked carbon would end up with five bonds, a ring π bond shifts one position over (the third arrow). The carbon keeps its hydrogen: in EAS the electrophile ADDS first and the H leaves later.',
        es: 'Tres flechas, un solo paso concertado. El par π de un enlace C=C ataca al nitrógeno — pero el nitrógeno ya tiene su octeto, así que uno de los pares π de sus N=O tiene que irse a un oxígeno en el mismo instante (esa es la segunda flecha). Y como el carbono atacado quedaría con cinco enlaces, un enlace π del anillo se corre una posición (la tercera flecha). El carbono conserva su hidrógeno: en SEAr el electrófilo primero SE SUMA y el H se va después.',
      },
    },
    {
      t: 0.46,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.54,
      label: { en: 'Arenium ion (intermediate)', es: 'Ion arenio (intermedio)' },
      desc: {
        en: 'The attacked carbon is now sp³, carrying BOTH the hydrogen and the nitro group, and the ring has lost its aromaticity — four π electrons over five carbons instead of six over six. The positive charge is drawn on the carbon para to the attack; it delocalizes strictly over the two ortho and para carbons of the ring. The strongly electron-withdrawing nitro group does NOT stabilize this cation — which is why nitrobenzene is severely deactivated toward further substitutions. This is the expensive intermediate: compared to SNAr\'s Meisenheimer anion, the arenium sits much higher in energy.',
        es: 'El carbono atacado ahora es sp³, con el hidrógeno Y el grupo nitro a la vez, y el anillo perdió su aromaticidad — cuatro electrones π sobre cinco carbonos en lugar de seis sobre seis. La carga positiva se dibuja en el carbono para del ataque; se deslocaliza estrictamente entre las posiciones orto y para del anillo. El grupo nitro, fuertemente atractor de electrones, NO estabiliza este catión — razón por la cual el nitrobenceno queda fuertemente desactivado para posteriores sustituciones. Este es el intermediario caro: comparado con el anión de Meisenheimer de SNAr, el arenio se encuentra a mucha mayor energía.',
      },
    },
    {
      t: 0.6,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.88,
      label: { en: 'Deprotonation: aromaticity returns', es: 'Desprotonación: vuelve la aromaticidad' },
      desc: {
        en: 'Water — which was created when the acid mixture made the nitronium — takes the proton back. Three arrows, one concerted step: the water lone pair grabs the H, the C–H pair falls back into the ring (restoring the π bond it used to be), and the shifted π bond moves once more to place the positive charge where the water can reach it. Aromaticity is restored, and that is the engine of the whole step.',
        es: 'El agua — que se creó cuando la mezcla ácida formó el nitronio — se lleva el protón. Tres flechas, un solo paso concertado: el par libre del agua toma el H, el par del enlace C–H cae de vuelta al anillo (restaurando el π que era) y el π corrido se mueve una vez más para dejar la carga positiva donde el agua pueda alcanzarla. La aromaticidad se restaura, y ese es el motor de todo el paso.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Products', es: 'Productos' },
      desc: {
        en: 'Nitrobenzene plus hydronium. The net change: an H traded for an NO₂, with the acid regenerated — the H₂SO₄ is a catalyst. Notice the family resemblance to SNAr: both are addition–elimination around a temporary loss of aromaticity. The difference is who adds first: in SNAr a NUCLEOPHILE adds and a leaving group departs; in EAS an ELECTROPHILE adds and a proton departs.',
        es: 'Nitrobenceno más hidronio. El cambio neto: un H cambiado por un NO₂, con el ácido regenerado — el H₂SO₄ es catalizador. Fijate el parecido de familia con SNAr: ambas son adición–eliminación alrededor de una pérdida temporaria de aromaticidad. La diferencia es quién se suma primero: en SNAr se suma un NUCLEÓFILO y se va un grupo saliente; en SEAr se suma un ELECTRÓFILO y se va un protón.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.3, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.55, label: { en: 'arenium ion', es: 'ion arenio' }, below: true },
      { x: 0.78, label: { en: '‡₂', es: '‡₂' } },
    ],
  },
  // Meseta lenta en las dos ventanas de tres flechas.
  speed: (t) => ((t > 0.14 && t < 0.44) || (t > 0.58 && t < 0.88) ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'The arenium ion is NOT aromatic — aromaticity returns only when the base takes the proton',
      es: 'El ion arenio NO es aromático — la aromaticidad vuelve sólo cuando la base toma el protón',
    },
    visible: t > 0.42 && t < 0.62,
  }),
  // No hay grupo saliente clásico: lo que se va es un protón, no un grupo con
  // su par. Los tres ítems universales no aplican.
  universalLegend: false,
  extraLegend: [
    {
      en: 'Electrons of the ring π bond (aromaticity breaks and returns)',
      es: 'Electrones del enlace π del anillo (la aromaticidad se rompe y vuelve)',
    },
    {
      en: 'Pair of the N=O bond that moves onto oxygen as the nitro forms',
      es: 'Par del enlace N=O que pasa al oxígeno mientras el nitro se forma',
    },
    {
      en: 'Water acting as the base that removes the proton',
      es: 'El agua hace de base que retira el protón',
    },
  ],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
