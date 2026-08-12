# Mecanismos en movimiento

Simulador interactivo de mecanismos de reacción orgánica: animaciones de
flechas de electrones, formación/ruptura de enlaces y diagramas de energía
sincronizados, pensado para proyectar en clase o para autoestudio.

Reacciones incluidas por ahora:

- **SN2** — sustitución nucleofílica bimolecular (ataque por la cara
  posterior, estado de transición único, inversión de Walden).
- **SN1** — sustitución nucleofílica unimolecular (ionización, carbocatión
  plano como intermedio real, ataque desde cualquiera de las dos caras).
- **E1** — eliminación unimolecular (mismo carbocatión que SN1, pero una
  base retira un hidrógeno beta y forma un alqueno en vez de que el
  nucleófilo ataque al carbono).
- **E2** — eliminación bimolecular (mecanismo concertado: las tres flechas
  —base→Hβ, C–H→π, C–Br→Br— ocurren a la vez, sin carbocatión intermedio;
  requiere geometría anti-periplanar entre el H beta y el Br).

Al abrir la app aparece una pantalla inicial para elegir qué mecanismo ver;
dentro del simulador hay pestañas para saltar entre reacciones sin volver
a esa pantalla.

## Idioma

La app está en inglés por defecto, con un botón (🌐 EN/ES) para pasar a
español. La primera vez, el idioma se autodetecta desde el navegador
(`navigator.language`); a partir de ahí, la elección explícita del usuario
se guarda en `localStorage` y tiene prioridad. Igual que con el tema
claro/oscuro, se aplica antes del primer render (ver el script en
`index.html`) para evitar parpadeos.

Todo el texto de cada reacción (título, resumen, pasos, badge, leyenda
extra) vive en `LocalizedText` — un objeto `{ en: '...', es: '...' }` — ver
`src/engine/types.ts`. El texto fijo de la UI (botones, leyenda genérica,
etc.) vive en `src/i18n/strings.ts`.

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
    LonePair.tsx      Par de electrones libres (dos puntos)
    EnergyDiagram.tsx Diagrama de energía genérico
    usePlayback.ts    Hook de reproducción (play/pausa/scrub/tween a paso)
    useTheme.ts       Hook de tema claro/oscuro/sistema
    useLanguage.ts    Hook de idioma (autodetección + toggle EN/ES)
  i18n/
    strings.ts       Diccionario de texto fijo de la UI, por idioma
  components/      Piezas de UI genéricas (controles, scrubber, descripción, pantalla inicial, toggles)
  reactions/
    sn2/             Módulo de la reacción SN2
    sn1/             Módulo de la reacción SN1
    e1/              Módulo de la reacción E1
    e2/              Módulo de la reacción E2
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
   `src/reactions/e1/MoleculeView.tsx` o `src/reactions/e2/MoleculeView.tsx`
   como plantilla: ahí está el patrón para animar posiciones con
   `lerp`/`smoothstep`, dibujar flechas con `<CurvedArrow>` y pares libres
   con `<LonePair>` — y, en el caso de E2, cómo mostrar varias flechas en
   la misma ventana temporal para un mecanismo concertado.
3. Dentro, `index.tsx`: exporta un objeto que cumple la interfaz
   `ReactionModule` (ver `src/engine/types.ts`) — título, ecuación,
   resumen de una línea (para la tarjeta de la pantalla inicial), pasos
   con sus descripciones, perfil de energía (`curve` + `peaks`), velocidad
   de reproducción opcional (`speed`) y badge/leyenda extra opcionales
   (`badge`, `extraLegend`). Todo el texto (salvo `equation`, que es
   notación química) va como `LocalizedText`, con clave `en` y `es`.
4. Registrarla en `src/reactions/index.ts`, agregándola al arreglo
   `REACTIONS`. Aparece automáticamente en la pantalla inicial y en las
   pestañas del simulador — el resto de la app es genérico y no necesita
   cambios.

## Stack

Vite + React + TypeScript. Sin librerías de animación externas: las
posiciones y opacidades se calculan directamente a partir de `t` en cada
render, así que el scrubbing (arrastrar el slider o saltar a un paso) es
exacto y reversible en cualquier punto de la reacción.
