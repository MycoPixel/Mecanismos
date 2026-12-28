# Mecanismos en movimiento

Simulador interactivo de mecanismos de reacción orgánica: animaciones de
flechas de electrones, formación/ruptura de enlaces y diagramas de energía
sincronizados, pensado para proyectar en clase o para autoestudio.

Reacciones incluidas por ahora:

- **SN2** — sustitución nucleofílica bimolecular (ataque por la cara
  posterior, estado de transición único, inversión de Walden).
- **SN1** — sustitución nucleofílica unimolecular (ionización, carbocatión
  plano como intermedio real, ataque desde cualquiera de las dos caras).
- **SNAr** — sustitución nucleofílica aromática, por adición–eliminación: el
  nucleófilo se suma al anillo formando el intermediario aniónico de
  Meisenheimer (un carbono sp³, aromaticidad rota) y después sale el bromuro
  y vuelve la aromaticidad. Un haluro arílico no tiene ni SN1 ni SN2: no hay
  hueco para el ataque posterior y un carbocatión arílico sería demasiado
  inestable.
- **E1** — eliminación unimolecular (mismo carbocatión que SN1, pero una
  base retira un hidrógeno beta y forma un alqueno en vez de que el
  nucleófilo ataque al carbono).
- **E1cb** — eliminación unimolecular vía base conjugada (orden invertido: la
  base quita **primero** el protón ácido del carbono α al carbonilo —que da un
  enolato estabilizado por resonancia— y **después** sale el grupo saliente,
  que es el paso lento y controlante). Sin carbocatión en ningún momento.
  Convive con E2 sobre el mismo sustrato: con un Br⁻, que es buen grupo
  saliente, el E2 es un competidor real, y E1cb sólo es inequívoco cuando el
  grupo saliente es pobre.
- **E2** — eliminación bimolecular (mecanismo concertado: las tres flechas
  —base→Hβ, C–H→π, C–Br→Br— ocurren a la vez, sin carbocatión intermedio;
  requiere geometría anti-periplanar entre el H beta y el Br).
- **Grignard** — adición nucleofílica al carbonilo (acetona + CH₃MgBr). Es la
  primera reacción de **adición** del conjunto: no hay grupo saliente, así que
  la leyenda universal se apaga y describe sus propios ítems. El reactivo se
  dibuja en su forma iónica —CH₃⁻ con par libre y carga, MgBr⁺ como
  contraión— porque el enlace C–Mg está muy polarizado (C δ−, Mg δ+). Dos
  pasos: la adición concertada al carbono del carbonilo da un alcóxido de
  magnesio, y un segundo paso concertado le dona un protón y recién ahí
  aparece el alcohol. El intermedio existe de verdad: es lo que se dibuja entre
  las dos ventanas de flechas.
- **HBr** — adición electrófila de HBr al propeno (Markovnikov). Es la versión
  espejo de todo lo nucleofílico: acá el **nucleófilo es la nube π del
  alqueno** y el electrófilo es el protón del H–Br. Dos flechas concertadas
  (π→H, H–Br→Br⁻) dejan un carbocatión secundario real —el mismo idioma visual
  de SN1, con su orbital p vacío punteado— y el Br⁻ del primer paso cierra el
  enlace en el segundo. La regla de Markovnikov se cuenta como lo que es: la
  consecuencia de que el carbocatión más sustituido es el más estable. Sin
  grupo saliente: `universalLegend: false`.
- **Br₂ (ion bromonio)** — halogenación de un alqueno con bromo molecular.
  La π polariza al Br₂ al acercarse y el mismo par π termina compartido entre
  los dos carbonos y el bromo: un **puente de tres centros** (ion bromonio,
  con "+" formal sobre el Br puente) en lugar de un carbocatión libre. El Br⁻
  que se generó abre el anillo por la única cara que el puente deja libre:
  **adición anti** (el badge cambia de texto al entrar al segundo paso).
  Contraste directo con HBr: puente vs. carbocatión abierto.
- **SEAr (nitración)** — sustitución aromática electrófila: nitración del
  benceno. Empieza con el nitronio ya formado (el texto del primer paso cuenta
  cómo lo genera la mezcla sulfonítrica: H₂SO₄ protona el HNO₃, el agua se va
  y queda O=N⁺=O). Tres flechas concertadas: π del anillo→N, π del N=O→O (el
  nitrógeno no puede exceder su octeto: para aceptar el C–N suelta un π) y el
  corrimiento de un π del anillo. Queda el **ion arenio** con el catión en
  para —más alto en energía que el anión de Meisenheimer de SNAr, que es la
  comparación que el texto pide— y la desprotonación por el agua (con
  hidronio como producto) devuelve la aromaticidad. Lo que se sustituye es el
  H: el parecido y la diferencia con SNAr están contados explícitamente en el
  último paso.
- **Aldólica** — adición aldólica de dos acetaldehídos, catalizada por base.
  Tres fases: desprotonación α (tres flechas concertadas: OH⁻→Hα, C–H→π y
  π(C=O)→O, que dejan el enolato en su forma O⁻), ataque del enolato al
  carbonilo de la **segunda** molécula (nace el esqueleto C–C) y protonación
  del alcóxido con la misma agua que nació en el paso uno: el badge lo grita —
  el OH⁻ sale otra vez, es catalizador y no reactivo.
- **Michael (1,4)** — adición conjugada: enolato de acetona + metil vinil
  cetona. El nucleófilo **se salta el carbonilo y cae en el Cβ**: el sistema π
  de la enona corre la carga hasta el oxígeno (queda el enolato del producto)
  y el protón entra en el Cα, donde el enolato conservaba su forma carbanión.
  El badge contrasta 1,4 contra 1,2; el último paso conecta con la anulaciones
  de Robinson.
- **Formación de iminas** — condensación de acetaldehído + metilamina,
  catalizada por ácido: la secuencia clásica completa sobre C=O — ataque del
  N → zwitterion tetraédrico (O⁻/N⁺) → carbinolamina → protonación del OH →
  –H₂O con formación concertada del C=N (ion iminio) → desprotonación que
  cierra el ciclo regenerando el H₃O⁺. El badge cuenta el compromiso de pH:
  el ácido activa al grupo saliente pero desactiva al nucleófilo.
- **Reacción de Wittig** — ylido de fósforo + carbonilo → alqueno + Ph₃P=O:
  ataque del carbanión del ylido (dibujado en su forma P⁺–C⁻) → betaína →
  ciclación intramolecular al **oxafosfetano** (anillo de cuatro miembros
  O–C–C–P) → fragmentación concertada donde nacen a la vez el C=C y el P=O.
  El badge nombra la fuerza motriz: el enlace P=O (~540 kJ/mol).
- **Diels–Alder [4+2]** — cicloadición de butadieno + etileno. La animación
  muestra primero la rotación **s-trans → s-cis** del dieno (el precio
  conformacional que pagan los dienos acíclicos) y después el paso
  **concertado**: tres flechas, seis electrones en un estado de transición
  cíclico, dos σ nuevos y un π que sobrevive dentro del anillo. Sin
  intermedio, sin cargas — el perfil de energía es una sola barrera ancha.
- **Saponificación** — hidrólisis básica del acetato de etilo. La secuencia
  completa de sustitución acílica: adición del OH⁻ → intermedio tetraédrico →
  eliminación del etóxido → transferencia de protón al carboxilato. El badge
  y el texto explican por qué es **irreversible** (el carboxilato ya no tiene
  un C=O electrófilo que atacar) mientras la esterificación de Fischer, que es
  esta misma secuencia al revés, se detiene en el equilibrio.
- **Radical (Cl₂/hν)** — cloración radicalaria del metano, el primer
  mecanismo **no iónico** del conjunto. Usa la nueva flecha de **media cabeza**
  ("pez", un electrón por flecha) que se agregó al motor: homólisis del Cl–Cl
  bajo luz (dos peces desde el medio del enlace), abstracción de H (nace el
  radical metilo, marcado con su punto solitario) y propagación con una Cl₂
  fresca que regenera Cl·. El badge cuenta la cadena: miles de turnos por
  fotón.

Al abrir la app aparece una pantalla inicial para elegir qué mecanismo ver;
dentro del simulador hay pestañas para saltar entre reacciones sin volver
a esa pantalla.

## Cómo se ve cada mecanismo

Los dibujos son estructuras de libro (enlaces, pares libres, cargas formales y
flechas curvas) generadas desde datos, en `src/reactions/mechanisms.ts`. Hay
tres vistas, y las dos primeras salen de los mismos datos:

- **Animación**: las flechas se trazan y los átomos pasan a la estructura
  siguiente, sincronizados con el diagrama de energía y la lista de pasos.
- **Esquema**: el mecanismo completo de una vez, como en un libro.
- **Quiz**: preguntas de práctica.

Desde la animación se descarga el mecanismo completo como **GIF** (para
PowerPoint o LibreOffice Impress; se anima al presentar) o la figura del paso
como **SVG**. Salen con los colores del tema activo; el tema claro da fondo
blanco. Las letras van como contornos (`scripts/make-glyphs.py`), así que se ven
igual en cualquier programa.

## Idioma

La app está en inglés por defecto, con un botón (🌐 EN/ES) para pasar a
español. La primera vez, el idioma se autodetecta desde el navegador
(`navigator.language`); a partir de ahí, la elección explícita del usuario
se guarda en `localStorage` y tiene prioridad. Igual que con el tema
claro/oscuro, se aplica antes del primer render (ver el script en
`index.html`) para evitar parpadeos.

Todo el texto de cada reacción (título, ecuación, resumen, pasos, badge,
leyenda extra) vive en `LocalizedText` — un objeto `{ en: '...', es: '...' }`
— ver `src/engine/types.ts`. El texto fijo de la UI (botones, leyenda
genérica, etc.) vive en `src/i18n/strings.ts`.

## Atajos de teclado

Para presentar sin ratón:

| Tecla | Acción |
| --- | --- |
| `Espacio` | Reproduce o pausa |
| `→` | Paso siguiente |
| `←` | Paso anterior |

Se ignoran cuando el foco está en el slider o en un botón, para no
secuestrar la navegación por tabulador. El texto visible de la descripción
tiene `aria-live="polite"`, así que un lector de pantalla anuncia el paso
actual al cambiar.

## Requisitos

- Node.js 20 o superior
- npm

## Uso

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (por defecto `http://localhost:5173`).

Otros comandos:

```bash
npm run build     # build de producción en dist/
npm run preview   # sirve el build de producción localmente
npm run lint      # revisa el código con oxlint
```

## Estructura del proyecto

```
src/
  engine/
    chem.ts          Átomos, enlaces y flechas: cada estructura sale de aplicar las flechas
    geometry.ts      Posiciones de etiquetas, pares, cargas y forma de las flechas
    MechanismSvg.tsx Dibujo SVG, con la transición animada entre dos estructuras
    timeline.ts      Qué estructura y qué flechas se ven en cada instante
    EnergyDiagram.tsx, usePlayback.ts, useTheme.ts, useLanguage.ts, types.ts
  components/        Pantalla inicial, figura fija, pasos, controles, esquema, quiz
  reactions/
    mechanisms.ts    Las estructuras y flechas de todas las reacciones
    <clave>/         Textos, pasos y perfil de energía de cada una
    index.ts         Registro central
scripts/
  check-mechanisms.mjs  Revisa valencias, cargas y referencias (`npm test`)
```

## Cómo agregar una reacción nueva

1. En `src/reactions/mechanisms.ts`, declarar un `Mechanism`: los átomos con su
   posición (en largos de enlace), los enlaces y las etapas. Cada etapa puede
   mover, agregar o quitar átomos y llevar flechas. No se dibujan los productos
   a mano: salen de aplicar las flechas, así que cargas y pares libres no se
   pueden descuadrar.
2. Crear `src/reactions/<clave>/index.tsx` con un `ReactionModule`: textos en
   `en` y `es`, perfil de energía y pasos. Cada paso dice qué estructuras se
   ven (`frames: [{ d: 1, arrows: true }]`).
3. Registrarla en `src/reactions/index.ts` y en `MECHANISMS`.
4. Correr `npm test` y mirar el esquema en pantalla.

Notación de flechas: `'o>c'` (par libre a átomo), `'c=o>o'` (par π al oxígeno),
`'c-br>br'` (enlace que se rompe), `'c1=c2>c2-h'` (hacia otro enlace),
`'cl.>cl~h'` (un solo electrón; `~` apunta al medio del enlace que se forma).
Un sufijo como `'|1'` o `'|-1'` fuerza el lado de la curva.

## Stack

Vite + React + TypeScript. Sin librerías de animación externas: las
posiciones y opacidades se calculan directamente a partir de `t` en cada
render, así que el scrubbing (arrastrar el slider o saltar a un paso) es
exacto y reversible en cualquier punto de la reacción.

## Notas de esta versión

- Se restauraron archivos que faltaban en la copia de trabajo: `tsconfig.json`
  y `vite.config.ts` (necesarios para `npm run build`), el módulo completo
  `src/reactions/snar/` (estaba importado pero no existía en el árbol) y el
  contenido de `src/reactions/sn2/index.tsx` (el archivo llegó vacío). El
  resto del motor, de los componentes y de las reacciones originales no se tocó.
- Las tres reacciones nuevas (HBr, Br₂, SEAr) siguen el contrato
  `ReactionModule` sin cambios en el motor: cada una vive en su carpeta y está
  registrada en `src/reactions/index.ts`.

## Notas de la segunda entrega (10 → 15 mecanismos)

- **Cinco mecanismos nuevos**: aldólica, Michael, Diels–Alder, saponificación
  y radicalaria — cubren las familias que faltaban: química de enolatos,
  pericíclicas, sustitución acílica y radicalaria. Total: 15.
- **Motor extendido sin romper el contrato**: `CurvedArrow` ganó la prop
  opcional `half` — dibuja la punta con **una sola aleta** (convención
  "pez"/fishhook de los mecanismos radicalarios, donde se mueve UN electrón y
  no un par). Ninguna reacción existente cambió: la prop es opcional y el
  valor por defecto mantiene la punta doble de siempre.
- **Color nuevo en el CSS** (`--chlorine`, tema claro y oscuro) para el cloro
  molecular de la reacción radicalaria, siguiendo el patrón de las variables
  por átomo que ya había (`--bromine`, `--magnesium`, etc.).
- Geometría verificada con capturas por instantes (t = 0, 0.25, 0.35, 0.5,
  0.6, 0.75, 0.87, 1.0) en los cinco módulos, en ambos idiomas y en los dos
  temas: contabilidad de cargas cerrada en todos los frames, los pasos y sus
  `figureT` alineados con las ventanas de flechas, y los perfiles de energía
  con valles reales marcados en `peaks`.
- QA de compilación: `npm run build` y `npm run lint` sin errores en el
  código nuevo.

## Notas de la tercera entrega (15 → 17 mecanismos + esquema de libro)

- **Dos mecanismos nuevos**: formación de iminas y reacción de Wittig — la
  familia del carbonilo con nitrógeno y fósforo. Total: 17.
- **Vista nueva "Esquema de libro"** (complementa, no reemplaza): cada
  reacción se puede leer ahora como el esquema estático de un libro de
  texto — fila por paso, flechas sobre los reactivos, resultado limpio a la
  derecha y anotaciones de condición (`–H₂O`, `hν`, `Δ`).
- **Motor**: `CurvedArrow` consume el nuevo `HideArrowsContext`
  (`arrowsContext.tsx`); sin contexto, el comportamiento es idéntico al de
  siempre. `StepFigure` acepta `hideArrows` y `BookScheme` arma las filas a
  partir de `scheme: SchemeRow[]` (nuevo campo opcional de
  `ReactionModule`).
- Los perfiles de energía de iminas (cuatro barreras, tres valles) y Wittig
  (betaína y oxafosfetano como mínimos reales) usan `profileCurve`, igual que
  SN1/E1/SNAr/E1cb/Grignard.

## Compartir y editar

- Cada reacción tiene su dirección (`#sn2`, `#sn2/esquema`, `#sn2/quiz`); «Copiar enlace» la copia.
- «Abrir en EnlaceCraft» abre el mecanismo completo o un paso como dibujo editable, con sus flechas
  curvas (`src/engine/enlacecraft.ts`). Necesita que EnlaceCraft entienda los enlaces `#edit=`.
