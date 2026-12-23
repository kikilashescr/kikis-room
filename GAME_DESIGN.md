# Kiki's Room

## Concepto

Juego cozy de organización y decoración para iPad. La jugadora abre cajas, descubre objetos y los coloca en el lugar correcto dentro de habitaciones ilustradas de fantasía. El proyecto se llama **Kiki's Room**.

## Principios de diseño

- Experiencia tranquila y accesible en español, pensada primero para toque en Safari de iPad y cómoda también con mouse o trackpad.
- Sin anuncios, compras, vidas ni temporizadores para decorar.
- Pistas opcionales (con práctica de inglés configurable desde ajustes secretos).
- Progreso guardado localmente en `localStorage` de forma independiente por habitación (`kiki.<id>.v1`) y desbloqueos en `kiki.unlocked`.
- Aplicación web progresiva (PWA) instalable desde Safari y funcional sin conexión tras cargar sus recursos.
- Respeto por la preferencia de movimiento reducido (`prefers-reduced-motion` y ajuste «Reducir movimiento»).

## Estilo visual

- Ilustraciones 2D con volumen, luz cálida y sombras suaves en escenas de proporción 3:2.
- Paleta acogedora de azul noche, lavanda, crema, melocotón y dorado.
- Interfaz clara, con áreas táctiles cómodas (mínimo 44 × 44 puntos CSS) y retroalimentación sutil al encajar o devolver objetos.

## Habitaciones jugables actuales

Actualmente el juego cuenta con **4 habitaciones jugables** que forman un recorrido continuo:

| # | ID (`localStorage`) | Habitación | Piezas | Cajas | Celebración | Siguiente destino (`nextLabel`) |
| --- | --- | --- | ---: | --- | --- | --- |
| 1 | `atico` | **El rincón de Kiki** | 12 | Muebles (0), Textiles (2), Decoración (6) | `sparkles` | Visitar la cafetería |
| 2 | `cafe` | **La Cafetería Mágica** | 16 | Muebles (0), Cocina (2), Merienda (6), Encanto (10) | `hearts` | Visitar la tienda |
| 3 | `pociones` | **La Tienda de Pociones** | 20 | Muebles (0), Taller (3), Cristales (7), Jardín (11), Luz (15) | `constellation` | Visitar el jardín |
| 4 | `jardin` | **El Jardín de las Mariposas** | 16 | Muebles (0), Jardinería (2), Picnic (6), Mariposas (10) | `butterflies` | Volver al inicio |

### 1. El rincón de Kiki (`atico`)
Habitación insignia de inicio: un ático al atardecer con ventanal a la izquierda donde Kiki organiza su refugio personal.
- **12 objetos** en 3 cajas: Cama, Mesita, Librero, Puf (`Muebles`); Alfombra, Cojín sobre la cama, Conejo sobre el puf, Pantuflas (`Textiles`); Lámpara sobre la mesita, Planta, Espejo, Tulipanes sobre el librero (`Decoración`).
- **Posiciones alternativas**: Pantuflas y Planta aceptan dos ubicaciones válidas.
- **Cierre**: *«¡Tu rincón está listo! Vamos a merendar.»*

### 2. La Cafetería Mágica (`cafe`)
Una cafetería de esquina en una tarde de lluvia donde Kiki prepara la merienda para una amiga.
- **16 objetos** en 4 cajas: Mesa, Mostrador, Vitrina, Repisa (`Muebles`); Cafetera, Café, Lechera, Bandeja (`Cocina`); Tazas, Galleta, Tarta, Pan (`Merienda`); Menta, Guirnalda, Florero, Tapete (`Encanto`).
- **Posiciones alternativas**: Menta, Guirnalda y Florero (sobre la repisa o sobre el mostrador).
- **Mensajes contextuales**: si se intenta colocar la galleta fuera de la bandeja, Kiki recuerda *«Esa galleta la guardé para mi amiga.»*; si falta la bandeja al elegir tazas o galleta, sugiere colocar primero la bandeja de la caja Cocina.
- **Cierre**: *«¡La merienda está lista! Hay luz en la tienda de enfrente.»*

### 3. La Tienda de Pociones (`pociones`)
Una botica de fantasía al anochecer donde la estrella de la vitrina se apagó y hay que devolverle el brillo.
- **20 objetos** en 5 cajas: Mesa, Armario, Pedestal, Estante (`Muebles`); Atril, Libro, Bandeja, Soporte (`Taller`); Luna, Sol, Nube, Esfera (`Cristales`); Lavanda, Helecho, Semillas, Terrario (`Jardín`); Base, Frasco, Estrella, Tapón (`Luz`).
- **Pista integrada (`clue`)**: una vez colocado el **Libro**, se habilita el botón *«Consultar el libro»* (y también se puede tocar el libro en la escena) con el mensaje *«De izquierda a derecha: luna, sol y nube. Guardá la estrella antes de tapar el frasco.»*.
- **Mensaje contextual**: al elegir el Tapón sin haber colocado la Estrella dentro del frasco, Kiki avisa *«Creo que todavía falta algo que brille. Primero colocá «Estrella» de la caja Luz.»*.
- **Posiciones alternativas**: Lavanda, Helecho y Terrario (en el estante o en el alféizar sin requerir soporte).
- **Cierre**: *«¡Volvió a brillar! ¿Ves el jardín entre las estrellas?»*

### 4. El Jardín de las Mariposas (`jardin`)
Un jardín luminoso preparado para recibir mariposas y disfrutar un picnic junto a Kiki y Chester.
- **16 objetos** en 4 cajas: Banco, Mesa de té, Arco de rosas, Regadera (`Muebles`); Fuente, Carretilla, Herramientas, Guantes (`Jardinería`); Casita de pájaros, Mariposario, Plantita, Semillas (`Picnic`); Manta, Fresas, Chester (ilustración independiente `generated_images/chester.png`), Banderines (`Mariposas`).
- **Posiciones alternativas**: Guantes, Plantita y Manta.
- **Cierre**: *«¡El jardín está lleno de vida! Chester encontró su rincón favorito.»*

## Próximas habitaciones

Planificadas como futuras expansiones del recorrido (mostradas como *Próximamente* en el selector):

- **La Biblioteca de las Nubes**
- **La Casita junto al Lago**

*(La antigua idea provisional de «La Torre del Astrónomo» queda descartada.)*

## Mecánica de juego

- Las cajas se desbloquean de forma progresiva según la cantidad total de objetos colocados en la habitación (`unlockAt`). Se puede alternar libremente entre cajas abiertas.
- Cada objeto puede colocarse arrastrándolo hasta la escena o seleccionándolo y tocando su destino.
- Una colocación correcta encaja el objeto con una animación suave y destello breve, guarda el avance y desbloquea nuevas cajas cuando corresponde.
- Una colocación incorrecta dentro de la escena devuelve el objeto a la bandeja sin penalizaciones y muestra un mensaje orientativo. Soltar fuera de la escena o sobre la bandeja cancela el arrastre limpiamente.
- Algunos objetos requieren una superficie de apoyo previa (`support`) y admiten una ubicación alternativa (`alternatives`) con soporte propio o superficie fija (`null`).
- Al colocar la última pieza se desbloquea la siguiente habitación, se muestra la celebración y la pantalla de resumen con opciones para avanzar, contemplar la habitación o volver a jugar sin perder desbloqueos.

## Esquema reusable de niveles (`window.KikiLevels`)

La configuración de habitaciones vive en `levels.js`, que expone la API `window.KikiLevels` y mantiene la constante global `levels = window.KikiLevels.levels` por compatibilidad.

### API pública

- `KikiLevels.levels`: arreglo con todas las habitaciones normalizadas.
- `KikiLevels.defineLevel(rawConfig)`: valida y normaliza una definición de habitación, calculando `boxList`, `boxTotals`, `pieceList`, `scene`, `companions`, `clue` y `nextLabel`, al tiempo que conserva `boxes`, `alternatives` y `pieces` (en formato tupla) por compatibilidad.
- `KikiLevels.getLevel(indexOrId)`: obtiene una habitación por índice numérico o por su `id` de texto (`'atico'`, `'cafe'`, `'pociones'`, `'jardin'`).
- `KikiLevels.validateLevel(level)`: valida una habitación individual y devuelve `{ valid, errors }`.
- `KikiLevels.validateAll()`: valida todo el catálogo de habitaciones y devuelve `{ valid, errors }`.

### Estructura de una habitación normalizada

```js
KikiLevels.defineLevel({
  id: 'atico',
  name: 'El rincón de Kiki',
  sheet: 'piezas',
  size: [1448, 1086],
  intro: 'Abrí Muebles para comenzar.',
  ending: '¡Tu rincón está listo! Vamos a merendar.',
  nextLabel: 'Visitar la cafetería',
  scene: {
    image: 'generated_images/atico.png',
    alt: 'Ático al atardecer con un ventanal a la izquierda',
    bgPosition: 'center center',
    bgSize: 'cover',
    thumbPosition: 'center center',
    thumbSize: 'cover',
    aspectRatio: '3 / 2',
    celebration: 'sparkles'
  },
  companions: [
    {
      id: 'kiki',
      alt: 'Kiki',
      image: 'generated_images/kiki-cozy.png',
      bgPosition: 'center center',
      bgSize: 'contain',
      left: 74,
      bottom: 24,
      height: 27,
      aspectRatio: '2 / 3',
      flipX: true
    }
  ],
  clue: null, // o { pieceId, buttonLabel, message }
  boxes: {
    furniture: ['Muebles', 0],
    textiles: ['Textiles', 2],
    decor: ['Decoración', 6]
  },
  alternatives: {
    slippers: [48, 82],
    plant: [12, 61]
    // Con soporte alternativo explícito: vase: [59, 40, 'counter'] o globe: [11, 39, null]
  },
  pieces: [
    {
      id: 'star',
      label: 'Cojín',
      box: 'textiles',
      crop: [16, 378, 338, 319], // o null si la pieza usa `image` propia
      image: null,               // ruta independiente, ej. 'generated_images/chester.png'
      bounds: [58, 36, 9, 12],   // [left, top, width, height] en %
      support: 'bed',            // opcional: id de la pieza soporte
      zIndex: null,              // opcional: orden explícito de apilado
      wrongMessage: null,        // opcional: mensaje al intentar un destino incorrecto
      missingSupportMessage: null // opcional: mensaje si falta el soporte previo
    }
  ]
});
```

### Campos calculados automáticamente

- `boxList`: arreglo `[{ id, label, unlockAt, total }]` en el orden declarado.
- `boxTotals`: mapa `{ [boxId]: cantidadDePiezas }` usado para bloquear/desbloquear cajas sin asumir un tamaño fijo de 4 piezas.
- `pieceList`: arreglo de objetos normalizados con todas las propiedades explícitas (`id`, `label`, `box`, `crop`, `image`, `bounds`, `support`, `zIndex`, `wrongMessage`, `missingSupportMessage`).
- `pieces`: arreglo de tuplas `[id, label, box, crop, bounds, support?]` generado a partir de `pieceList` para compatibilidad con integraciones previas.

### Reglas de validación (`validateAll`)

1. IDs de niveles y piezas únicos y no vacíos.
2. Textos requeridos (`name`, `intro`, `ending`, `nextLabel`) y configuración completa de `scene`.
3. Recortes `crop` dentro de los límites `size` de la hoja de sprites cuando `image` es `null`.
4. Todas las referencias `box` existen en `boxes` y ninguna caja queda vacía.
5. Todas las coordenadas `bounds` y `alternatives` permanecen dentro del rango `0..100%`.
6. Todas las referencias `support` (principales y alternativas) existen, preceden a la pieza dependiente en `pieceList` y no forman ciclos.
7. Si existe `clue`, su `pieceId` corresponde a una pieza real de la habitación.
