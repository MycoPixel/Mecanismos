import type { QuizQuestion } from '../engine/types';

export const QUIZZES: Record<string, QuizQuestion[]> = {
  sn2: [
    {
      question: {
        en: 'Why does the nucleophile attack strictly at 180° from the leaving group in an SN2 reaction?',
        es: '¿Por qué el nucleófilo ataca estrictamente a 180° del grupo saliente en una reacción SN2?',
      },
      options: [
        {
          text: {
            en: 'The nucleophile overlaps with the back lobe of the empty σ*(C–X) antibonding orbital.',
            es: 'El nucleófilo se solapa con el lóbulo trasero del orbital antienlazante σ*(C–X).',
          },
          correct: true,
        },
        {
          text: {
            en: 'The carbon forms a planar carbocation accessible from both faces.',
            es: 'El carbono forma un carbocatión plano accesible por ambas caras.',
          },
          correct: false,
        },
        {
          text: {
            en: 'Steric repulsion from the solvent pushes the nucleophile backwards.',
            es: 'La repulsión estérica del disolvente empuja al nucleófilo hacia atrás.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'The HOMO of the nucleophile must donate electron density into the LUMO of the substrate, which is the σ* antibonding orbital oriented exactly 180° opposite the C–Br bond, causing Walden inversion.',
        es: 'El orbital HOMO del nucleófilo debe donar densidad al LUMO del sustrato, que es el orbital antienlazante σ* orientado exactamente a 180° del enlace C–Br, causando la inversión de Walden.',
      },
    },
    {
      question: {
        en: 'What is the substrate reactivity order in SN2 reactions?',
        es: '¿Cuál es el orden de reactividad de los sustratos en reacciones SN2?',
      },
      options: [
        {
          text: { en: 'Methyl > 1° > 2° >> 3° (unreactive)', es: 'Metilo > 1° > 2° >> 3° (no reactivo)' },
          correct: true,
        },
        {
          text: { en: '3° > 2° > 1° > Methyl', es: '3° > 2° > 1° > Metilo' },
          correct: false,
        },
        {
          text: { en: 'Tertiary substrates react fastest due to hyperconjugation', es: 'Los sustratos terciarios son más rápidos por hiperconjugación' },
          correct: false,
        },
      ],
      explanation: {
        en: 'Steric hindrance around the electrophilic carbon destabilizes the crowded 5-coordinate transition state. Tertiary substrates do not undergo SN2.',
        es: 'El impedimento estérico alrededor del carbono electrófilo desestabiliza el estado de transición pentacoordinado. Los sustratos terciarios no experimentan SN2.',
      },
    },
  ],
  sn1: [
    {
      question: {
        en: 'What is the rate-determining step in an SN1 reaction?',
        es: '¿Cuál es el paso determinante de la velocidad en una reacción SN1?',
      },
      options: [
        {
          text: {
            en: 'Heterolytic cleavage of the C–X bond to form the carbocation.',
            es: 'La rotura heterolítica del enlace C–X para formar el carbocatión.',
          },
          correct: true,
        },
        {
          text: {
            en: 'Nucleophilic attack of hydroxide on the carbocation.',
            es: 'El ataque nucleofílico del hidróxido al carbocatión.',
          },
          correct: false,
        },
        {
          text: {
            en: 'Proton transfer to the leaving group.',
            es: 'La transferencia de protón al grupo saliente.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'Ionization requires overcoming the largest activation barrier. The reaction rate depends solely on substrate concentration: rate = k[R-X].',
        es: 'La ionización requiere superar la mayor barrera de activación. La velocidad depende exclusivamente de la concentración del sustrato: v = k[R-X].',
      },
    },
    {
      question: {
        en: 'What is the stereochemical outcome of an SN1 reaction at a chiral stereocenter?',
        es: '¿Cuál es el resultado estereoquímico de una SN1 en un centro quiral?',
      },
      options: [
        {
          text: {
            en: 'Racemization (formation of both enantiomers) due to attack on either face of the planar sp² carbocation.',
            es: 'Racemización (ambos enantiómeros) por ataque por cualquiera de las dos caras del carbocatión plano sp².',
          },
          correct: true,
        },
        {
          text: {
            en: 'Complete retention of configuration.',
            es: 'Retención completa de la configuración.',
          },
          correct: false,
        },
        {
          text: {
            en: 'Strict 100% Walden inversion.',
            es: 'Inversión estricta de Walden al 100%.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'Because the carbocation intermediate is planar with an empty p orbital perpendicular to the molecular plane, attack from the top face or bottom face occurs with equal probability.',
        es: 'Al ser el carbocatión un intermedio plano sp² con un orbital p vacío perpendicular, el ataque por la cara superior o inferior tiene probabilidades equiparables.',
      },
    },
  ],
  e2: [
    {
      question: {
        en: 'What geometric conformation is required for an E2 elimination to occur?',
        es: '¿Qué conformación geométrica es indispensable para que ocurra una eliminación E2?',
      },
      options: [
        {
          text: {
            en: 'Anti-periplanar geometry (dihedral angle ≈ 180°) between Cβ–H and Cα–leaving group.',
            es: 'Geometría anti-periplanar (ángulo diedro ≈ 180°) entre Cβ–H y Cα–grupo saliente.',
          },
          correct: true,
        },
        {
          text: {
            en: 'Syn-coplanar perpendicular geometry (90° dihedral).',
            es: 'Geometría perpendicular syn-coplanar (ángulo diedro de 90°).',
          },
          correct: false,
        },
        {
          text: {
            en: 'Prior ionization into a free carbocation.',
            es: 'Ionización previa en un carbocatión libre.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'Anti-periplanar alignment allows the electrons of the breaking σ(C–H) bond to smoothly overlap with the empty σ*(C–X) orbital as the new π bond forms.',
        es: 'La alineación anti-periplanar permite que los electrones del enlace σ(C–H) que se rompe se solapen en fase con el orbital vacío σ*(C–X) mientras nace el nuevo enlace π.',
      },
    },
  ],
  bromonium: [
    {
      question: {
        en: 'Why does electrophilic addition of Br₂ to an alkene give anti stereospecificity?',
        es: '¿Por qué la adición electrofílica de Br₂ a un alqueno produce estereoquímica anti?',
      },
      options: [
        {
          text: {
            en: 'The cyclic bromonium bridge blocks one entire face, forcing Br⁻ to attack from the opposite face.',
            es: 'El puente bromonio cíclico bloquea una cara entera, forzando al Br⁻ a atacar por la cara opuesta.',
          },
          correct: true,
        },
        {
          text: {
            en: 'A free carbocation rotates freely before bromide attacks.',
            es: 'Se forma un carbocatión libre que rota antes del ataque del bromuro.',
          },
          correct: false,
        },
        {
          text: {
            en: 'Both bromine atoms attack simultaneously on the same face (syn addition).',
            es: 'Ambos átomos de bromo atacan simultáneamente por la misma cara (adición syn).',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'Back-donation from the bromine atom forms a three-membered bromonium ring that shields one face. The incoming nucleophile must perform a backside attack like in an SN2.',
        es: 'La retrodonación del bromo forma un anillo de tres miembros que apantalla una cara. El nucleófilo entrante debe atacar por la cara dorsal como en una SN2.',
      },
    },
  ],
  dielsalder: [
    {
      question: {
        en: 'Why must the 1,3-diene adopt an s-cis conformation for the Diels–Alder reaction?',
        es: '¿Por qué el 1,3-dieno debe adoptar conformación s-cis para la cicloadición de Diels–Alder?',
      },
      options: [
        {
          text: {
            en: 'In s-trans, C1 and C4 are too far apart to simultaneously overlap with the dienophile.',
            es: 'En conformación s-trans, C1 y C4 están demasiado separados para solaparse a la vez con el dienófilo.',
          },
          correct: true,
        },
        {
          text: {
            en: 'The s-trans conformer is aromatic and cannot react.',
            es: 'La forma s-trans es aromática y no puede reaccionar.',
          },
          correct: false,
        },
        {
          text: {
            en: 'The reaction proceeds through a stepwise diradical intermediate.',
            es: 'La reacción procede por etapas a través de un birradical.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'Only in the s-cis geometry do the terminal p orbitals of C1 and C4 point in the same direction, allowing concerted suprafacial [4+2] overlap with the dienophile.',
        es: 'Solo en la geometría s-cis los orbitales p terminales de C1 y C4 apuntan en la misma dirección, permitiendo el solapamiento suprafacial concertado [4+2].',
      },
    },
  ],
  eas: [
    {
      question: {
        en: 'Why is nitrobenzene ~100,000 times less reactive toward electrophilic substitution than benzene?',
        es: '¿Por qué el nitrobenceno es ~100.000 veces menos reactivo en sustitución electrofílica que el benceno?',
      },
      options: [
        {
          text: {
            en: 'The –NO₂ group is strongly electron-withdrawing (-I and -M) and severely destabilizes the positive arenium cation.',
            es: 'El grupo –NO₂ es fuertemente atractor (-I y -M) y desestabiliza severamente el catión arenio positivo.',
          },
          correct: true,
        },
        {
          text: {
            en: 'The nitro group donates electrons and shields the benzene ring.',
            es: 'El grupo nitro dona electrones y apantalla el anillo bencénico.',
          },
          correct: false,
        },
        {
          text: {
            en: 'The reaction becomes a nucleophilic substitution instead.',
            es: 'La reacción se transforma en una sustitución nucleofílica.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'The positively charged nitrogen in the nitro group pulls electron density from the aromatic π system, lowering HOMO energy and raising the activation barrier for electrophilic attack.',
        es: 'El nitrógeno formalmente positivo del grupo nitro retira densidad electrónica del sistema π aromático, reduciendo la energía del HOMO y elevando la barrera de activación.',
      },
    },
  ],
  aldol: [
    {
      question: {
        en: 'Why are carbonyl α-hydrogens significantly acidic (pKa ≈ 17) compared to alkane C–H bonds (pKa ≈ 50)?',
        es: '¿Por qué los hidrógenos α al carbonilo son notablemente ácidos (pKa ≈ 17) frente a los de un alcano (pKa ≈ 50)?',
      },
      options: [
        {
          text: {
            en: 'The conjugate base (enolate) is stabilized by resonance with the negative charge delocalized onto the electronegative oxygen.',
            es: 'La base conjugada (enolato) se estabiliza por resonancia con la carga negativa deslocalizada sobre el oxígeno electronegativo.',
          },
          correct: true,
        },
        {
          text: {
            en: 'The C–H bond is shorter than an ordinary single bond.',
            es: 'El enlace C–H es más corto que un enlace simple ordinario.',
          },
          correct: false,
        },
        {
          text: {
            en: 'The carbonyl carbon behaves as a Bronsted base.',
            es: 'El carbono del carbonilo actúa como una base de Bronsted.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'Deprotonation creates an enolate where the carbanionic resonance form is in equilibrium with the major oxyanion form, significantly stabilizing the conjugate base.',
        es: 'La desprotonación crea un enolato donde la forma resonante carbaniónica está en equilibrio con la forma oxianiónica mayoritaria, estabilizando enormemente la base conjugada.',
      },
    },
  ],
  grignard: [
    {
      question: {
        en: 'Why must Grignard reactions (R–MgX) be performed under strictly anhydrous (water-free) conditions?',
        es: '¿Por qué las reacciones de Grignard (R–MgX) deben llevarse a cabo en condiciones estrictamente anhidras (sin agua)?',
      },
      options: [
        {
          text: {
            en: 'The carbanion-like carbon is an extremely strong base (pKa conjugate alkane ~50) and is instantly quenched by water to form an alkane.',
            es: 'El carbono tipo carbanión es una base extremadamente fuerte (pKa alcano ~50) y se destruye al instante con agua formando un alcano inerte.',
          },
          correct: true,
        },
        {
          text: {
            en: 'Water polymerizes magnesium into metallic crystals.',
            es: 'El agua polimeriza el magnesio en cristales metálicos.',
          },
          correct: false,
        },
        {
          text: {
            en: 'The C–Mg bond is non-polar and hydrophobic.',
            es: 'El enlace C–Mg es apolar e hidrofóbico.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'The polarized C–Mg bond makes carbon strongly nucleophilic and basic. Any trace of water or protic solvent immediately protonates it, destroying the reagent before it can attack a carbonyl.',
        es: 'El enlace C–Mg fuertemente polarizado hace que el carbono sea sumamente nucleofílico y básico. Cualquier traza de agua o protón ácido lo destruye antes de poder atacar al carbonilo.',
      },
    },
  ],
  radical: [
    {
      question: {
        en: 'What distinguishes electron movement in a free radical mechanism compared to polar ionic mechanisms?',
        es: '¿Qué distingue el movimiento de electrones en un mecanismo radicalario frente a uno iónico polar?',
      },
      options: [
        {
          text: {
            en: 'Single electrons move individually, represented by fishhook (half-headed) arrows.',
            es: 'Se mueven electrones individuales de uno en uno, representados con flechas anzuelo (media cabeza).',
          },
          correct: true,
        },
        {
          text: {
            en: 'Radicals always carry full +1 or -1 formal charges.',
            es: 'Los radicales siempre portan cargas formales completas +1 o -1.',
          },
          correct: false,
        },
        {
          text: {
            en: 'Radical reactions never involve homolytic cleavage.',
            es: 'Las reacciones radicalarias nunca implican homólisis.',
          },
          correct: false,
        },
      ],
      explanation: {
        en: 'Radical chemistry involves homolytic bond breaking and single electron transfers, denoted with fishhook arrows, whereas ionic reactions involve electron pairs denoted with standard curved arrows.',
        es: 'La química de radicales involucra ruptura homolítica y transferencia de electrones individuales con flechas anzuelo, a diferencia de las flechas curvas de par electrónico de los mecanismos iónicos.',
      },
    },
  ],
};
