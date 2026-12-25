# Kik’s Room — Observatorio mágico

Paquete de assets para un juego 2D de decoración.

## Estructura
- `background/`: escenario vacío, 1536 × 1024 px (relación 3:2).
- `sprites/characters/`: Kiki y Chester, con fondo transparente.
- `sprites/furniture/`: mobiliario vacío, sin accesorios integrados.
- `sprites/desk/`: accesorios del escritorio, independientes.
- `sprites/shelf/`: accesorios del librero y libros.
- `sprites/decor/`: decoración del suelo, banquito y techo.
- `reference/`: ilustración original de la habitación con los objetos colocados.
- `assets.json`: inventario con rutas relativas, tamaños y sugerencias de anclaje.

## Uso
Cada sprite es un PNG con canal alfa. Se puede importar como textura independiente y escalar de manera proporcional. Usar el fondo como capa inferior; incorporar la alfombra antes de colocar los muebles; después, añadir accesorios y personajes. Los elementos que cuelgan utilizan un anclaje superior.

Los libros agrupados y galletas en el plato son conjuntos decorativos. Hay un libro individual y una estrella colgante independiente, que se pueden reutilizar varias veces.

Estas imágenes son recreaciones fieles de la escena original, no capas extraídas píxel por píxel: las partes ocultas se redibujaron. Sus tamaños y perspectiva pueden presentar pequeñas diferencias. Ajustar las escalas y puntos de encaje en el motor del juego. Los archivos no contienen código de arrastre ni colisiones.
