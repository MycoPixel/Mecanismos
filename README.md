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

## Dos vistas de cada mecanismo

Debajo de la ecuación hay un selector con dos modos, y los dos leen la MISMA
coreografía (los mismos instantes `figureT`), así que nunca se contradicen:

- **⚡ Simulación** — la vista interactiva de siempre: animación sincronizada
  con el diagrama de energía, scrubbing, lista de pasos que scrollea con la
  reacción.
- **📖 Esquema de libro** — el mecanismo COMPLETO desplegado de una vez, como
  en un libro de texto: una fila por paso con las flechas curvas dibujadas
  sobre la estructura que reacciona (izquierda), el estado resultante limpio
  (derecha), la anotación de la flecha (`–H₂O`, `hν`, `H₂O`...) y el nombre
  del paso como pie de figura. Ideal para imprimir, sacar capturas o leer el
  mecanismo entero de un tirón.

Las filas de cada reacción viven en su módulo como `scheme: SchemeRow[]`
(índices de pasos + anotaciones; ver `SchemeRow` en `src/engine/types.ts`).
El panel "resultado" apaga todas las flechas mediante `HideArrowsContext`
(`src/engine/arrowsContext.tsx`), que consume `CurvedArrow` — un solo punto
de corte, sin tocar ninguna `MoleculeView`.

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
  engine/          Motor genérico, sin conocimiento de ninguna reacción
    types.ts         Contrato ReactionModule (con LocalizedText para todo texto)
    math.ts           Funciones puras: interpolación, curvas, geometría de Bézier
    CurvedArrow.tsx   Flecha de electrones reutilizable (con punta sincronizada)
    arrowsContext.tsx Contexto HideArrows: apaga flechas (paneles "resultado" del esquema)
    LonePair.tsx      Par de electrones libres (dos puntos)
    EnergyDiagram.tsx Diagrama de energía genérico
    usePlayback.ts    Hook de reproducción (play/pausa/scrub/tween a paso)
    useTheme.ts       Hook de tema claro/oscuro/sistema
    useLanguage.ts    Hook de idioma (autodetección + toggle EN/ES)
  i18n/
    strings.ts       Diccionario de texto fijo de la UI, por idioma
  components/      Piezas de UI genéricas (controles, scrubber, lista de pasos, esquema de libro, pantalla inicial, toggles)
  reactions/
    sn2/             Módulo de la reacción SN2
    sn1/             Módulo de la reacción SN1
    snar/            Módulo de la reacción SNAr
    e1/              Módulo de la reacción E1
    e1cb/            Módulo de la reacción E1cb
    e2/              Módulo de la reacción E2
    grignard/        Módulo de la reacción de Grignard (adición)
    hbr/             Módulo de la adición de HBr (Markovnikov)
    bromonium/       Módulo de la halogenación con Br₂ (ion bromonio)
    eas/             Módulo de la nitración del benceno (SEAr)
    aldol/           Módulo de la adición aldólica (enolatos)
    michael/         Módulo de la adición de Michael (1,4)
    imina/           Módulo de la formación de iminas (C=N)
    wittig/          Módulo de la reacción de Wittig (ylido + carbonilo)
    dielsalder/      Módulo de la cicloadición [4+2]
    sapon/           Módulo de la saponificación (acílica)
    radical/         Módulo de la cloración radicalaria (cadena)
    index.ts         Registro central — acá se listan las reacciones activas
  App.tsx          Orquesta pantalla inicial + selector de reacción + canvas + controles
```

## Cómo agregar una reacción nueva (por ejemplo, E3 hipotético)

Cada reacción es un módulo independiente y autocontenido — no hay que tocar
el motor ni las demás reacciones para agregar una.

1. Crear la carpeta `src/reactions/<clave>/`.
2. Dentro, `MoleculeView.tsx`: un componente que recibe `{ t: number }`
   (la coordenada de reacción, de 0 a 1) y devuelve el SVG de la molécula
   en ese instante. Usar `src/reactions/sn2/MoleculeView.tsx`,
   `src/reactions/e1/MoleculeView.tsx`, `src/reactions/e2/MoleculeView.tsx`
   o `src/reactions/snar/MoleculeView.tsx` como plantilla: ahí está el
   patrón para animar posiciones con `lerp`/`smoothstep`, dibujar flechas con
   `<CurvedArrow>` y pares libres con `<LonePair>` — y, en el caso de E2, cómo
   mostrar varias flechas en la misma ventana temporal para un mecanismo
   concertado. Ojo con `<LonePair>`: su `dx`/`dy` es un vector de
   desplazamiento desde el átomo (hace `cx + dx`), no una dirección a
   normalizar.

   Cuatro errores que ni el compilador ni una mirada rápida detectan, y que
   conviene contar en el DOM en vez de estimar a ojo:

   - **Contá los pares libres por valencia.** O de carbonilo neutro: 2; O de
     éter/alcoxilo: 2, y 3 al pasar a alcóxido; Br⁻: 4; carbono carbaniónico: 1.
   - **Un doble enlace son dos líneas coexistiendo en opacidad completa**,
     sólo desplazadas unos píxeles. Cruzarlas con opacidades complementarias
     hace que nunca se vea el doble enlace y el carbonilo se lee como un
     alcohol.
   - **No superpongas dos formas de resonancia.** Dibujar a la vez la forma
     C⁻ y la O⁻ de un enolato muestra una especie con dos cargas negativas.
   - **Sumá las cargas y comprobá que dan cero en todos los frames.** Es
     distinto del punto anterior: aquí no se trata de una especie mal dibujada
     sino de una cuenta que no cierra a mitad de una transición, y el ojo no la
     ve. Hay que enumerar el DOM y sumar las opacidades de cada glifo de carga,
    glifo por glifo. En Grignard la carga migra del carbono nucleofílico al
     oxígeno del alcóxido y de ahí al del agua, mientras el "+" del Mg no se
     mueve: es fácil dejar un tramo con dos "−" dibujados a la vez.
     Dibujá la que justifica la flecha que viene y describí la otra en el
     texto del paso.
3. Dentro, `index.tsx`: exporta un objeto que cumple la interfaz
   `ReactionModule` (ver `src/engine/types.ts`) — título, ecuación,
   resumen de una línea (para la tarjeta de la pantalla inicial), pasos
   con sus descripciones, perfil de energía (`curve` + `peaks`), velocidad
   de reproducción opcional (`speed`) y badge/leyenda extra opcionales
   (`badge`, `extraLegend`). Todo el texto visible va como `LocalizedText`,
   con clave `en` y `es` — incluida la `equation`: la notación en sí es la
   misma en los dos idiomas, pero el nombre del intermediario o del estado
   de transición que va en medio de la línea sí se traduce.

   El perfil de energía es una función `curve(x) → e`, con `x` en `[0,1]` y
   la energía `e` en unidades arbitrarias. El diagrama escala solo el rango
   vertical, así que la curva puede dar valores negativos: eso dibuja una
   reacción **exotérmica**, con los productos por debajo de los reactivos.
   El `0` es el nivel de los reactivos y sobre él se dibuja el eje.

   ```js
   curve: (x) => 4 * x * (1 - x) + 0.4 * x   // endotérmica
   curve: (x) => 4 * x * (1 - x)             // isoenergética
   curve: (x) => 4 * x * (1 - x) - 0.5 * x   // exotérmica
   ```

   En `peaks`, declará la `x` de cada estado de transición (o intermediario,
   con `below: true`) donde la curva realmente tiene su máximo o su mínimo;
   si la declarás lejos del ápice, la etiqueta queda desalineada.

   Para un mecanismo de **dos etapas** no sumes gaussianas: dos campanas
   anchas se solapan y levantan un bulto en el medio, así que el
   intermediario queda como un máximo local (cuando tendría que ser el
   mínimo) y aparecen valles espurios sin etiquetar. Usá `profileCurve` de
   `engine/math.ts`, que interpola por tramos los puntos de control con
   `smoothstep`: cada punto es exacto, los reactivos quedan en `e = 0` y las
   etiquetas de `peaks` caen justo en el ápice.

   ```js
   const PROFILE = [
     [0.0,  0.0],   // reactivos
     [0.28, 1.0],   // ‡₁
     [0.52, 0.3],   // intermediario: tiene que ser un MÍNIMO local
     [0.78, 0.78],  // ‡₂
     [1.0, -0.1],   // productos
   ];
   ```

   El `t` de cada paso tiene que caer **dentro** de la ventana temporal de las
   flechas que ese paso describe. Si el paso arranca después de que su flecha
   ya se dibujó, el usuario ve la flecha con el subtítulo del paso anterior.
   Así fue como se colaron las de SNAr: se dibujaban enteras durante el paso
   "¿por qué importa el nitro?", que es una explicación sin animación. Al
   revés también: la meseta de `speed` tiene que caer en el paso que
   merece ser mirado (en SN1 y E1, sobre el carbocatión).

   La leyenda muestra por defecto tres ítems universales (par del
   nucleófilo/base, par del grupo saliente, enlace σ). Las reacciones de
   **adición** no tienen grupo saliente, así que deben poner
   `universalLegend: false` y describir sus propios ítems con
   `extraLegend`; si no, la leyenda afirmaría que hay un grupo saliente en un
   mecanismo donde nada se va. `src/reactions/grignard/` es la primera que lo
   hace.

   En las reacciones donde un mismo electrón cambia de dueño a lo largo del
   mecanismo, conviene que los dos Dibujos que lo representan sean
   **complementarios** y sumen 1: en Grignard, el par libre del carbono
   nucleofílico se apaga exactamente mientras aparece el tercer par libre del
   oxígeno (es el mismo par, que se Mudó del C al O), y el par que ataca al H
   se apaga mientras aparece el enlace O–H (es el par, convertido en enlace).
   Lo mismo con las líneas del C=O: la principal nunca se atenúa y la segunda
   se desvanece, en vez de cruzarlas.

   Y cuidado con **cuántos hidrógenos tiene el agua** del trabajo final: si el
   reactivo es H₂O y dona un H, lo que queda es hidróxido (3 pares libres y
   carga −1), así que el tercer par libre y la carga "−" tienen que aparecer
   juntos, al romperse el O–H. Si se dibujara con tres H sería hidronio
   (H₃O⁺, con carga positiva) y entonces el MgBr⁺ quedaría sin contraión al
   final: la reacción cerraría en +1 en lugar de en cero.
4. Registrarla en `src/reactions/index.ts`, agregándola al arreglo
   `REACTIONS`. Aparece automáticamente en la pantalla inicial y en las
   pestañas del simulador — el resto de la app es genérico y no necesita
   cambios.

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
