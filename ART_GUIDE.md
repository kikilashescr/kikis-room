# Guía de Arte y Pipeline Rápido — Kiki's Room

Esta guía reúne los **3 prompts maestros probados** y el flujo estándar para agregar habitaciones nuevas en **1 sola pasada**, manteniendo el estilo visual exacto de los primeros niveles (`atico.png`, `locales.png`, `jardin-mariposas.png`).

---

## Flujo en 4 pasos por habitación

1. **Generar arte** usando las plantillas de abajo (idealmente 1 hoja 2×2 de outfits de Kiki cada 4 niveles para ahorrar cuota).
2. **Procesar imágenes automáticamente** (PNG + fondo transparente + *defringe* sin orillas blancas + recortes exactos):
   ```bash
   python3 tools/process_assets.py bg <fondo.jpg> generated_images/<id>.png
   python3 tools/process_assets.py sheet <piezas.jpg> generated_images/<id>-piezas.png --cols 4 --rows 5
   python3 tools/process_assets.py sheet <kiki.jpg> generated_images/kiki-outfits-3.png --cols 2 --rows 2
   ```
3. **Ajustar posiciones en 30 segundos con el Modo Editor**:
   - Abrir **Ajustes**, tocar 10 veces a Kiki para abrir **Secret settings** y activar **«Modo editor de posiciones»**.
   - Arrastrar cada objeto, Kiki y Chester en pantalla, ajustar tamaño con `−` / `+` y pulsar **«Copiar coordenadas»** para pegarlo en `levels.js`.
4. **Validar todo con un comando**:
   ```bash
   python3 tools/process_assets.py validate
   ```

---

## Plantilla 1 · Fondo 3:2 a Pantalla Completa (obligatorio)

> **Regla de oro:** Siempre referenciar `generated_images/locales.png` y `generated_images/atico.png` para garantizar encuadre **edge-to-edge (98%)**, 3 lámparas cálidas colgantes, iluminación viva y esquinas estrelladas — **NUNCA** un cuarto chico flotando en fondo plano.

```text
Generate a lush, richly detailed, full-frame 3:2 cozy 2.5D isometric empty room background for "<NOMBRE>" in Kiki's Room.

CRITICAL FRAMING & STYLE REFERENCE:
Study /Users/alonso/Projects/kikis-room/generated_images/locales.png (Magical Café and Potion Shop) and /Users/alonso/Projects/kikis-room/generated_images/atico.png.
- FILL THE ENTIRE 3:2 CANVAS EDGE-TO-EDGE: wall pillars reach x=1% and x=99%, cornice reaches y=0%, front floor corner reaches y=99%. NEVER draw a small floating box with empty margins.
- Only the small outer corner triangles outside the walls show a rich glowing deep indigo-violet starry night sky with soft pastel clouds.
- Rich painterly gouache storybook lighting, warm glowing pools of light, and cozy charm.

UNIQUE ARCHITECTURE FOR "<NOMBRE>":
- Palette: <PALETA ÚNICA>
- Back-left wall: <VENTANA / ARQUITECTURA IZQUIERDA ÚNICA>
- Back-right wall: <PARED DERECHA / NICHO / DETALLE ARQUITECTÓNICO ÚNICO>
- Ceiling / Upper frame: 3 warm glowing hanging pendant lamps + <GUIRNALDA / MOLDURA TEMÁTICA>
- Floor: COMPLETELY EMPTY <TIPO DE PISO ÚNICO> filling the entire lower diamond.
- ZERO furniture, ZERO rugs, ZERO objects, ZERO characters, ZERO text!
```

---

## Plantilla 2 · Hoja 4×5 de 20 Objetos Isométricos

```text
Generate a clean 4-column × 5-row sprite sheet of 20 distinct cozy isometric game objects for "<NOMBRE>" in Kiki's Room, matching the exact pastel painterly storybook style of /Users/alonso/Projects/kikis-room/generated_images/panaderia-piezas.png.

CRITICAL REQUIREMENTS:
- Pure solid flat white (#FFFFFF) background, NO cast shadows underneath objects, generous empty margin around every single object (1 item per cell, zero overlapping, zero text/labels/grid lines).
- Consistent 2.5D isometric perspective matching a room viewed from the front corner.

Row 1..5: <LISTA DE 20 OBJETOS>
```

---

## Plantilla 3 · Hoja 2×2 de 4 Outfits de Kiki

```text
Generate a clean 2-column × 2-row character pose sheet of 4 adorable full-body outfits for Kiki in Kiki's Room, matching the EXACT face, warm brown skin tone, big expressive dark eyes, long wavy dark brown hair, pink bow ribbon, chibi/storybook proportions, and painterly pastel style of /Users/alonso/Projects/kikis-room/generated_images/kiki-locales.png.

CRITICAL LAYOUT REQUIREMENTS:
- Pure solid flat white (#FFFFFF) background, NO cast shadows underneath feet, NO ground/floor, generous empty white margin around every single character (zero overlap, zero text/labels/grid lines).
- Top-left / Top-right / Bottom-left / Bottom-right: <4 OUTFITS>
```
