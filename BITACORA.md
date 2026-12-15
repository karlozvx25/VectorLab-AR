# Bitacora de Cambios (Changelog)

Este documento registra cronologicamente todas las modificaciones, mejoras y correcciones realizadas en el proyecto por el agente de IA bajo la supervision del usuario.

---

## [2026-12-14] - Pulido editorial de la vista de lección y visor 3D
- **Autor:** Agente IA (Supervisado por Usuario)
- **Descripcion:** Se elevó la calidad de presentación de la lección (Unidad 1 · Tema 1.1) y del visor 3D al nivel editorial de la portada, respetando la paleta (#F6F5F0 / #FFFFFF / #1E3A2F) y sin cambiar la lógica funcional de la calculadora ni del visor. Se resolvieron contraste, tipografía, espaciado y distribución.

### Detalles Tecnicos
- **Como funciona:** Tipografía editorial serif (títulos 30px/1.1/#111827/-0.025em/400; párrafos 15px/1.625/#374151) con jerarquía clara. Se eliminó el eyebrow `UNIDAD · TEMA` duplicado de la tarjeta izquierda y el `<header>` que repetía el título (queda solo en el pill del Navbar), sustituido por una fila fina con el botón discreto "Volver al explorador libre". `whyBlock` ahora es un callout con borde-izq 4px, fondo crema, radio 0/12/12/0 e ícono SVG de bombilla en círculo verde al 12%. `clarify` pasó a acordeón con botón +/− (aria-expanded) y tarjeta con borde sutil. El quiz usa opciones como tarjetas en columna (gap 10px, borde #E5E7EB, radio 12px, padding 14px) con hover crema, correcta verde #2F7D5B + prefijo "✓" y errónea roja #B3472F. Los botones de navegación son primario sólido (#1E3A2F, hover #2A4A3D) y secundario (borde #E5E7EB), radio 12px, peso 500. El visor se reorganizó en una barra de control superior compacta (flex justify-between) con label+input+`⌨ Teclado` a la izquierda y, a la derecha, toggle de malla (superficie) o badge `‖v‖` monoespaciado + chips `Ej. 1/2` (vector); el canvas ahora ocupa ~80% (flex:1 + min-height) y crece con la columna izquierda (`align-items:stretch`). En el canvas: flecha más gruesa (lineWidth 4) con cono más grande (coneLen≈0.28·len, coneRadius≈0.5·coneLen), guías perpendiculares punteadas a X/Y/Z (dash [5,5], rgba(107,122,114,.55)) en sustitución de la escalera, rejilla base `drawGroundGrid` en z=0 y badge de magnitud dibujado con `roundRectPath` (fondo blanco translúcido, borde #E7E3D8, mono 600 13px #1E3A2F) cerca de la punta. `MathKeypad` se volvió un panel controlado (sin toggle interno) desplegado debajo de la barra. Se añadió un `ResizeObserver` (solo cliente) para redibujar el canvas al crecer con el layout flexible.

- **Archivos Modificados/Creados:**
  - `app/components/LessonWorkspace.tsx` (Modificado: eyebrow eliminado, whyBlock con ícono, clarify acordeón, prop `lesson` eliminado)
  - `app/components/LessonPlayer.tsx` (Modificado: `lessonHeader` reemplazado por `lessonTopbar` con salida discreta)
  - `app/components/InteractiveQuizCard.tsx` (Modificado: opciones en tarjetas, prefijo ✓)
  - `app/components/GraphCalculator.tsx` (Modificado: barra de control unificada, badge HTML, chips, keypad controlado, rejilla, guías, flecha gruesa, badge canvas, ResizeObserver)
  - `app/components/MathKeypad.tsx` (Modificado: panel controlado sin toggle interno)
  - `lib/render3d.ts` (Modificado: `drawArrow` con `width` + cono mayor; `drawGroundGrid`)
  - `app/globals.css` (Modificado: tipografía, quiz, botones, layout visor, badge/chips/keypad; sin borrar reglas legacy)

### Notas de Impacto / Pruebas
- [x] `npm run build` pasa.
- [x] `npm test` pasa (2/2: render + parser/GLB).
- [x] `npm run lint` pasa.
- [x] Se verificó que `lib/math.ts`, `app/api/model/route.ts` y `worker/index.ts` no fueron modificados.
- [x] Se mantuvo el vector en verde bosque #1E3A2F; no se introdujo color cobalto.
- [ ] Requiere actualizar variables de entorno: No.

---

## [2026-12-14] - Entorno unificado: modo lección + calculadora gráfica integradas
- **Autor:** Agente IA (Supervisado por Usuario)
- **Descripcion:** Se refactorizo la UI/UX para que el "modo lección" (Unidad 1 · Tema 1.1) y la "calculadora gráfica" funcionen como un solo entorno guiado e integrado, manteniendo la identidad editorial (fondo crema #F6F5F0, tarjetas blancas, serif para títulos, sans-serif para controles, verde bosque #1E3A2F para acciones primarias).

### Detalles Tecnicos
- **Como funciona:** Se añadio un sistema de tokens de diseño (bloque `@theme` de Tailwind v4 + variables `:root` actualizadas) con la paleta crema/verde bosque/tinta. Se extendio el modelo de datos (`CalculatorPayload` + campo opcional `calculator?` en `LessonStep`) y se anadieron payloads de calculadora a los 6 pasos de la leccion 1.1 (vector `[2,3,1]` en pasos 0-3, `[2,3,2]` en 4-5, `scalarToggle` en paso-0). Se crearon 6 componentes nuevos: `MathKeypad` (insercion consciente del cursor con `selectionStart`/`setSelectionRange`), `GraphCalculator` (calculadora unificada surface/vector con termometro escalar y canvas interactivo), `Navbar` (marca + pill del temario), `CurriculumDrawer` (sustituye a UnitSelector, cierra con Escape/clic-fuera/boton), `InteractiveQuizCard` (extrae el quiz accesible) y `LessonWorkspace` (layout 2 columnas 5fr/7fr). La leccion orquesta la inyeccion del preset mediante `presetNonce` consumido como `key` (remount limpio), con "flash" del input y fade del canvas (opacity 0.6→1). La vista de superficies se refactorizo para usar `GraphCalculator` en modo surface conservando hero ("De la ecuación al espacio real"), AR (`model-viewer` con `ar-modes="webxr scene-viewer quick-look"`), descarga GLB y las 5 superficies precargadas. Se elimino el placeholder "Sin visualización para este paso.".

- **Archivos Modificados/Creados:**
  - `app/globals.css` (Modificado: bloque @theme, variables :root actualizadas, estilos nuevos de componentes y feedback del quiz con nueva paleta)
  - `lib/lessons/types.ts` (Modificado: interface `CalculatorPayload` y campo `calculator` en `LessonStep`)
  - `lib/lessons/unidad1/01-vectores-espacio.ts` (Modificado: payloads `calculator` en los 6 pasos)
  - `app/components/MathKeypad.tsx` (Creado)
  - `app/components/GraphCalculator.tsx` (Creado)
  - `app/components/Navbar.tsx` (Creado)
  - `app/components/CurriculumDrawer.tsx` (Creado)
  - `app/components/InteractiveQuizCard.tsx` (Creado)
  - `app/components/LessonWorkspace.tsx` (Creado)
  - `app/components/LessonPlayer.tsx` (Modificado: usa LessonWorkspace; salida renombrada a "Volver al explorador libre"; placeholder eliminado)
  - `app/page.tsx` (Modificado: Navbar + CurriculumDrawer reemplazan a UnitSelector; SurfaceLab refactorizada con GraphCalculator)
  - `app/components/UnitSelector.tsx` (Eliminado: sustituido por CurriculumDrawer)
  - `app/components/VectorScene.tsx` (Eliminado: su render de flecha fue absorbido por GraphCalculator)

### Notas de Impacto / Pruebas
- [x] Se verifico que la vista de superficies conserva AR (`model-viewer`), descarga GLB y hero "De la ecuación al espacio real".
- [x] Se verifico que el parser seguro (`lib/math.ts`), el generador GLB (`app/api/model/route.ts`) y `worker/index.ts` no fueron modificados.
- [x] `npm run build` pasa.
- [x] `npm test` pasa (2/2).
- [x] `npm run lint` pasa.
- [ ] Requiere actualizar variables de entorno: No.

---

## [2026-12-14] - Sistema de lecciones interactivas: Unidad 1 (Vectores en el espacio) - Subtema 1.1
- **Autor:** Agente IA (Supervisado por Usuario)
- **Descripcion:** Se transformo VectorLab-AR de un graficador de superficies a una plataforma de lecciones interactivas paso a paso. Se implemento el sistema de lecciones (contrato de tipos, catalogo del temario TecNM, reproductor de lecciones, visualizacion de vectores 3D y selector de unidades) y se redacto el contenido didactico del subtema 1.1 (Definicion de un vector en el plano y en el espacio y su interpretacion geometrica), con tono natural de mentor y espacio seguro para el estudiante.

### Detalles Tecnicos
- **Como funciona:** Se extrajo el proyector 3D de `app/page.tsx` a `lib/render3d.ts` (API `project`, `drawAxes`, `drawArrow`, tipos `Vec3`/`Camera`), con proyeccion identica a la original. Se creo un sistema de lecciones con contrato de tipos (`Lesson`, `LessonStep`, `CheckItem`, `VizKind`) que separa el contenido (datos) de la presentacion (`LessonPlayer` generico). El catalogo refleja las 5 unidades del temario TecNM ACF-0904; solo la 1.1 (leccion) y la 4 (herramienta de superficies) estan activas; el resto marcadas "Próximamente". La navegacion por secciones (`UnitSelector`) alterna entre leccion y superficies sin romper la vista existente (AR/model-viewer intacto). La leccion 1.1 tiene 6 pasos (motivacion → definicion → flecha → componentes → R3 → norma) con "que", "porque" destacado, visualizacion interactiva (`VectorScene`: flecha 3D, componentes punteadas y norma) y verificacion de opcion multiple con feedback sin juicio.

- **Archivos Modificados/Creados:**
  - `lib/lessons/types.ts` (Creado: contrato de tipos del sistema de lecciones)
  - `lib/lessons/catalog.ts` (Creado: catalogo del temario TecNM con 5 unidades y helper `groupByUnit`)
  - `lib/lessons/unidad1/01-vectores-espacio.ts` (Creado: contenido didactico del subtema 1.1, 6 pasos)
  - `lib/render3d.ts` (Creado: proyector 3D reutilizable extraido de `page.tsx`)
  - `app/components/VectorScene.tsx` (Creado: visualizacion 3D interactiva de vectores con componentes y norma)
  - `app/components/LessonPlayer.tsx` (Creado: reproductor de lecciones paso a paso con navegacion, progreso y verificacion accesible)
  - `app/components/UnitSelector.tsx` (Creado: selector de unidades/subtemas)
  - `app/page.tsx` (Modificado: `SurfaceCanvas` refactorizado a `lib/render3d.ts`; extraccion de `SurfaceLab`; navegacion por secciones)
  - `app/globals.css` (Modificado: estilos de leccion, selector y VectorScene en lenguaje visual SyborX)

### Notas de Impacto / Pruebas
- [x] Se verifico que no afecte a la vista de superficies (AR/model-viewer intacto).
- [x] Se verifico que el parser seguro (`lib/math.ts`) y el generador GLB (`app/api/model/route.ts`) no fueron modificados.
- [x] `npm run build` pasa.
- [x] `npm test` pasa (2/2).
- [x] `npm run lint` pasa.
- [ ] Requiere actualizar variables de entorno: No.

---

## [2026-12-14] - Auditoría de frontend: CSS roto, canvas, accesibilidad
- **Autor:** Agente IA (Supervisado por Usuario)
- **Descripcion:** Auditoría general. Causa raíz de la vista de lección "sin estilos" (bombilla gigante, botones sin formato): en `app/globals.css` el `@media(max-width:520px)` de la portada no se cerraba y el bloque envolvía todo el CSS de lección/calculadora, que solo aplicaba en ≤850px. Se cerró la llave y se quitó la sobrante al final del archivo.

### Cambios
- **CSS:** `footer` global acotado a `main>footer` (deformaba el pie de la tarjeta con `padding:5vw`); eliminada la regla global `canvas{height:540px}`; canvas de la calculadora en `position:absolute; inset:0` (evita crecimiento por tamaño intrínseco en pantallas retina); calculadora `sticky` en escritorio mientras se lee la lección; contraste de texto secundario mejorado y fuentes mínimas de 11px; botón "← Volver al explorador libre" a la izquierda con hover.
- **render3d.ts:** la punta de la flecha ahora es un cono real (facetas con descarte de caras traseras, orden por profundidad y sombreado) en lugar de un polígono plano.
- **GraphCalculator.tsx:** zoom con listener nativo `wheel` no pasivo (el `preventDefault` de React no funcionaba); control por teclado (flechas, +/-); `onPointerCancel`; badge ‖v‖ limitado al canvas; aviso cuando el vector escrito no es válido.
- **LessonWorkspace.tsx:** título del paso `h3` → `h2`.

### Pendiente conocido
- `vizParams` (`showComponents`, `showNorm`) de los pasos 3 y 5 de la lección no se usan todavía en el visor.
- CSS heredado sin uso (`.workspace`, `.viewer`, `.lessonBody`, etc.) puede eliminarse.

---

## [2026-12-14] - Lecciones: layout ancho, capas Componentes/Norma y descarga 3D
- **Autor:** Agente IA (Supervisado por Usuario)
- **Layout:** `.lessonPlayer` hasta 1800px, columnas 4fr/7fr con tipografía fluida (`clamp`) y calculadora `sticky` de alto completo; escena 3D más grande (escala de proyección 0.075 → 0.095).
- **Capas en el visor de vectores:** botones "Componentes" (camino x→y→z con etiquetas) y "Norma" (diagonal √(x²+y²) en el plano y panel con el desarrollo de ‖v‖). Los pasos 4 y 6 de la lección los activan por defecto (`showComponents` / `showNorm` en `CalculatorPayload`).
- **Descarga 3D en lecciones:** `/api/model?v=x,y,z` genera un GLB (vector + ejes) además del de superficies; botón "Descargar modelo 3D" en la barra de la calculadora en modo vector.

---

## [2026-12-14] - Teclado como popover y tarjeta de lección con scroll propio
- **Teclado (`MathKeypad.tsx`):** ya no es un panel grande. Ahora es un popover compacto (332px) anclado al botón "Teclado", con material translúcido, animación de entrada desde su origen, cierre con Escape / clic fuera, y teclas con respuesta instantánea al presionar. Superficie: pestañas `123` / `ƒ(x)`; vector: bloque numérico con `⟨ ⟩`. Se añadieron dígitos (antes no había). Corregido: la tecla `ln` insertaba `ln(` pero el parser solo reconoce `log`; las funciones ahora insertan `f()` con el cursor dentro.
- **Lección (`LessonWorkspace.tsx`):** la tarjeta izquierda tiene cabecera (progreso) y pie (Anterior/Siguiente) fijos y solo el contenido hace scroll, con desvanecido en los bordes y `overscroll-behavior: contain`. La página ya no se desplaza en escritorio; el visor ocupa el alto restante. En móvil el pie es `sticky`.

---

## [2026-12-14] - Teclado con notación de Cálculo Vectorial
- **Pestañas:** `123`, `ƒ(x)` (solo superficie), `∇` Vectorial (î ĵ k̂, ⟨ ⟩, ‖ ‖, a·b, a×b, ∇, ∇·, ∇×, ∇², ∂, ∂/∂x|y|z, ℝ², ℝ³, →, ⟂, ∥), `∫` Cálculo (∫ ∬ ∭ ∮ Σ, dx dy dz dA dV ds dr, ∞, lim, ± ≤ ≥ ≠ ≈ ∈) y `θ` Griegas/subíndices.
- **Evaluación:** el vector acepta `2î + 3ĵ − k̂` (también i, j, k). La fórmula de superficie normaliza `× · ∗ ÷ − π √ ² ³`, y añade `ln`, `e`, `asin/acos/atan`, `sinh/cosh/tanh`. Los símbolos que son solo notación (∇, ∂, ∫, griegas…) muestran un aviso claro en vez de "Símbolo no permitido".
- `MathKeypad.tsx`, `GraphCalculator.tsx` (parseVector), `lib/math.ts`.

---

## [2026-12-14] - Modo "Escalar" rediseñado
- En el paso 1 de la lección, "Escalar" ahora muestra un termómetro centrado con un solo número editable (por defecto 25), sin ejes 3D ni controles de vector (‖v‖, ejemplos, capas, descarga). Antes el medidor quedaba cortado y sin sentido didáctico.
- El teclado en modo escalar solo ofrece números. El contenedor del canvas ya no impone 420px mínimos dentro de la lección (se cortaba en ventanas bajas).

---

## [2026-12-14] - Escala numérica en la gráfica
- `drawAxisScale` (render3d.ts): marcas y números discretos sobre X, Y y Z, con halo claro, color por eje y densidad adaptable al zoom (cada 1, 2 o 5 unidades). Se aplica a vectores y superficies.
- Interruptor "Escala" (vector) / "Ocultar números" (superficie) para quitarlos si estorban.
- La etiqueta de la punta muestra ahora las coordenadas ⟨x, y, z⟩ y ‖v‖.
- Fix: la fila de botones de la calculadora se cortaba en anchos pequeños.

---

## [2026-12-14] - Realidad aumentada en lecciones + QR en escritorio
- **Nuevo `ArLauncher.tsx`:** botón "Ver en AR" reutilizable (model-viewer: Quick Look en iPhone, Scene Viewer/WebXR en Android). En escritorio abre un diálogo con código QR (generado en el navegador con `qrcode`, sin servicios externos) que abre la misma página en el celular; avisa si se está en `localhost`.
- Se usa en la Unidad 4 (superficies) y en las lecciones (vector actual de la calculadora). `page.tsx` ya no contiene lógica de AR.
- **Enlace directo:** la sección vive en el hash (`#unidad1-01`, `#unidad4-superficies`), así el QR abre la lección correcta y el botón "atrás" funciona entre secciones.
- **Escala:** el GLB del vector pasó de 1 m a ~0.6 m de ancho (tamaño de mesa) con grosores proporcionales.
- Dependencias nuevas: `qrcode`, `@types/qrcode`. Prueba actualizada; `npm test` pasa.
- **Pendiente de validar:** abrir la AR en un iPhone y un Android reales (requiere HTTPS, p. ej. `cloudflared tunnel --url http://localhost:3000`).

---

## [2026-12-14] - Pantalla de aterrizaje del QR y mejor aspecto del modelo AR
- **QR:** ahora abre `#ar=<modelo>&name=<nombre>`, una pantalla para celular con el modelo 3D grande y un botón "Ver en AR" (`ArLanding.tsx`). Solo acepta modelos de `/api/model?`.
- **Modelo de superficies:** color por altura (rampa azul → verde → amarillo) mediante textura PNG embebida (compatible con Quick Look de iPhone, que ignora colores por vértice); ejes más delgados; malla más oscura.
- **Probado en iPhone real:** la AR funciona (superficie colocada sobre una mesa).
- `vite.config.ts`: `allowedHosts` para `.trycloudflare.com` (solo desarrollo).
