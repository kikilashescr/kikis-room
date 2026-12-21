# Las dos próximas aventuras de Kiki

Propuesta de diseño para la demo. El punto de partida es **El rincón de Kiki**, el ático de 12 objetos que ya se puede jugar. La estrella que Kiki abraza en la portada aparece en ambas habitaciones como un pequeño hilo conductor.

| Nivel | Meta | Piezas | Cajas | Qué aprende la jugadora |
| --- | --- | ---: | ---: | --- |
| 2 · La Cafetería Mágica | Preparar una merienda para dos | 16 | 4 | Distinguir dónde se prepara, se exhibe y se sirve |
| 3 · La Tienda de Pociones | Encender una estrella dentro de un frasco | 20 | 5 | Combinar pistas visuales y preparar superficies en varios pasos |

Las cajas se abren al alcanzar el total indicado de **objetos colocados en la habitación**. Se puede volver a cualquier caja abierta. Cada fila representa una pieza arrastrable, incluso cuando el dibujo incluye varios elementos. Los números de la última columna indican requisitos previos. Un guion significa que basta con abrir la caja.

## 2 · La Cafetería Mágica

**Entrada** — «¡Hoy viene una amiga! ¿Preparamos la mesa junto a la ventana?»

Una tarde de lluvia en una cafetería de esquina. Luz de miel, madera de cerezo, azulejos de crema y detalles de fresa y pistacho. La ventana empañada deja ver el toldo de una tienda con una luna dorada. Kiki lleva un delantal con un bolsillo de corazón.

**Composición** — Detrás a la izquierda, un ventanal y un banco fijo para dos. A la derecha, una pared con azulejos y una toma junto al futuro mostrador. El centro queda libre para circular. Kiki espera junto a la entrada delantera derecha. Dejar los muebles jugables fuera del fondo. El banco, la toma y la luz natural orientan sin dibujar siluetas.

| ID | Caja · apertura | Pieza | Lugar válido | Requiere |
| --- | --- | --- | --- | --- |
| C01 | Muebles · 0 | Mesa redonda | Frente al banco del ventanal | — |
| C02 | Muebles · 0 | Mostrador | Pared de azulejos, a la derecha | — |
| C03 | Muebles · 0 | Vitrina de pie | Extremo izquierdo del mostrador, hacia el centro | — |
| C04 | Muebles · 0 | Repisa | Pared de azulejos, por encima del mostrador | — |
| C05 | Cocina · 2 | Cafetera | Extremo derecho del mostrador, junto a la toma | C02 |
| C06 | Cocina · 2 | Frasco de café | Lado izquierdo de la repisa | C04 |
| C07 | Cocina · 2 | Lechera | Junto a la cafetera, sobre el mostrador | C05 |
| C08 | Cocina · 2 | Bandeja de corazón | Centro de la mesa | C01 |
| C09 | Merienda · 6 | Dos tazas | Parte posterior de la bandeja | C08 |
| C10 | Merienda · 6 | Galleta de estrella | Parte delantera de la bandeja | C08 |
| C11 | Merienda · 6 | Tarta de fresas | Estante superior de la vitrina | C03 |
| C12 | Merienda · 6 | Canasta de pan | Estante inferior de la vitrina | C03 |
| C13 | Encanto · 10 | Maceta de menta | Cualquiera de los dos extremos del alféizar | — |
| C14 | Encanto · 10 | Guirnalda | Arco de la ventana o viga sobre la barra | — |
| C15 | Encanto · 10 | Florero | Extremo derecho de la repisa o esquina libre del mostrador | C04 o C02 según el destino |
| C16 | Encanto · 10 | Tapete de bienvenida | Entrada, delante de la puerta | — |

**Momento de descubrimiento** — La bandeja tiene una hendidura de estrella en el frente. Si la jugadora intenta guardar la galleta en la vitrina, Kiki sugiere «Esa la guardé para mi amiga». Si falta la bandeja, «¿En qué podríamos servir la merienda?». La ayuda contextual no muestra el destino.

**Cierre** — Al colocar 16 piezas, el vapor de las tazas forma dos corazones. La lluvia se despeja y se ilumina la luna del local de enfrente. «¡La merienda está lista! Hay luz en la tienda de enfrente». Se habilita **Visitar la tienda**. La galleta puede colocarse en cualquier momento después de la bandeja.

## 3 · La Tienda de Pociones

**Entrada** — «La estrella de la vitrina se apagó. ¿Me ayudás a devolverle su brillo?»

Una pequeña botica de fantasía al anochecer. Madera de ciruelo, vidrio color menta, latón y reflejos lavanda. Kiki conserva el lazo rosa y lleva una capa corta con estrellas. Una taza de la cafetería descansa en una ventana alta, fuera de las zonas jugables.

**Composición** — A la izquierda, una ventana de luna y ganchos para hierbas. En el fondo, un arco alto para el armario. A la derecha, una pared con un mosaico solar. La mesa ocupa el primer plano izquierdo y el pedestal el derecho. Reservar el centro para que se vea el suelo y colocar a Kiki en un lateral. Los símbolos se distinguen por forma y color.

| ID | Caja · apertura | Pieza | Lugar válido | Requiere |
| --- | --- | --- | --- | --- |
| P01 | Muebles · 0 | Mesa de trabajo | Primer plano izquierdo, bajo la luz | — |
| P02 | Muebles · 0 | Armario abierto | Arco central del fondo | — |
| P03 | Muebles · 0 | Pedestal | Primer plano derecho, bajo el mosaico | — |
| P04 | Muebles · 0 | Estante de pared | Entre la ventana y el armario | — |
| P05 | Taller · 3 | Atril | Lado izquierdo de la mesa | P01 |
| P06 | Taller · 3 | Libro de estrellas | Atril inclinado | P05 |
| P07 | Taller · 3 | Bandeja de latón | Lado derecho de la mesa | P01 |
| P08 | Taller · 3 | Soporte de frascos | Repisa central del armario | P02 |
| P09 | Cristales · 7 | Frasco lunar | Hueco de media luna del soporte | P08 |
| P10 | Cristales · 7 | Frasco solar | Hueco de sol del soporte | P08 |
| P11 | Cristales · 7 | Frasco de nube | Hueco ondulado del soporte | P08 |
| P12 | Cristales · 7 | Esfera de vidrio | Centro de la bandeja de latón | P07 |
| P13 | Jardín · 11 | Flores secas | Cualquiera de los dos ganchos de la ventana | — |
| P14 | Jardín · 11 | Helecho | Junto a la pata exterior de la mesa o al lado del pedestal | — |
| P15 | Jardín · 11 | Caja de semillas | Mitad izquierda del estante de pared | P04 |
| P16 | Jardín · 11 | Terrario | Mitad derecha del estante o alféizar | P04 o ninguno según el destino |
| P17 | Luz · 15 | Base de terciopelo | Sobre el pedestal | P03 |
| P18 | Luz · 15 | Frasco de los deseos | Encaje de la base de terciopelo | P17 |
| P19 | Luz · 15 | Estrella dormida | Interior del frasco abierto | P18 |
| P20 | Luz · 15 | Tapón de luna | Boca del frasco, con la estrella dentro | P19 |

**Momento de descubrimiento** — El libro abierto muestra una ilustración de los tres símbolos del soporte y un frasco con una estrella bajo un tapón. Se puede consultar de nuevo tocándolo sin un objeto seleccionado. El orden de los frascos se deduce por las formas grabadas. El libro es una pista visual opcional. Si la jugadora intenta cerrar el frasco vacío, Kiki dice «Creo que todavía falta algo que brille».

**Cierre** — Con las 20 piezas colocadas, la estrella proyecta una constelación en el techo. Su dibujo parece una casita entre árboles. «¡Volvió a brillar! ¿Ves esa casita en el bosque?». Ofrecer **Ver mi habitación** y **Volver al inicio**. Mantener La Casa del Bosque como próxima aventura hasta que sea jugable.

## Práctica de inglés

Conservar el ajuste global de práctica. Con la práctica activa, cada pista pide cinco respuestas, una por tiempo verbal, con tres opciones mezcladas y corrección en español. Cinco aciertos revelan la pista de inmediato. Uno o más errores producen una sola espera de 30 segundos al final de la ronda. Se puede decorar mientras tanto. Con la práctica desactivada la pista aparece al tocarla. Las equivocaciones al decorar nunca generan esperas.

Ejemplos para mezclar con el banco actual. La primera opción de cada fila es la solución antes de barajar.

| Nivel | Frase | Opciones | Clave para la explicación |
| --- | --- | --- | --- |
| 2 | Kiki usually ___ the café at eight. | opens / open / opening | Rutina en tercera persona |
| 2 | Yesterday we ___ a strawberry cake. | made / make / will make | Ayer, acción terminada |
| 2 | Look! The milk ___ right now. | is bubbling / bubbled / was bubbling | Está pasando ahora |
| 2 | I ___ tea when the bell rang. | was pouring / am pouring / will pour | Acción en curso cuando sonó la campana |
| 2 | Tomorrow my friend ___ the café. | will visit / visited / has visited | Mañana, futuro con will |
| 3 | The moon jar ___ every night. | glows / glow / glowing | Cada noche, rutina |
| 3 | Last night Kiki ___ a golden key. | found / finds / will find | Anoche, pasado simple |
| 3 | Look! The stars ___ right now. | are shining / were shining / shone | Ahora, sujeto plural |
| 3 | We ___ the shelves when the light went out. | were cleaning / are cleaning / will clean | Acción interrumpida en el pasado |
| 3 | Tomorrow I ___ the glass jar. | will open / opened / have opened | Will seguido de la forma base |

## Plan de producción y verificación

1. **Probar la distribución.** Preparar una maqueta 3:2 por habitación. Verificar que la bandeja admita las tazas y la galleta, y que los tres huecos del soporte se puedan tocar por separado. Procurar áreas táctiles de 44 × 44 puntos CSS como mínimo. Si se superponen, aceptar la superficie completa para la pieza seleccionada o ampliar la vista del mueble.
2. **Preparar el arte.** Por nivel, crear un fondo vacío, una hoja transparente de cuatro columnas y una fila por caja, una pose de Kiki, una miniatura y una capa de celebración. Separar el frente de vidrio de la vitrina y del frasco para que el contenido quede detrás. Comparar las escenas vacía y llena antes de ajustar las coordenadas.
3. **Separar los datos de cada nivel.** Extraer de app.js las piezas, cajas, umbrales, destinos y capas. Cada destino define su propio soporte y su zona táctil. Derivar los recortes de las dimensiones de cada hoja. Mantener las cuatro piezas por caja y el arrastre con captura de puntero. Mostrar solo los destinos válidos al pedir pista.
4. **Guardar sin perder el ático.** Conservar kiki.atico.v1. Usar claves independientes para cafetería y tienda, guardar el destino elegido y registrar los niveles desbloqueados por separado. Reconocer partidas previas con el ático completo. Repetir una habitación conserva los desbloqueos. Identificar cada ronda de inglés por nivel y objeto.
5. **Probar en Safari para iPad y en Mac.** Completar cada nivel en dos órdenes, probar todas las alternativas, cerrar y restaurar a mitad de una cadena, cancelar un arrastre, probar toque y ratón, verificar pistas con y sin práctica y cambiar de nivel durante la espera. Incluir los recursos en la caché de la PWA y repetir sin conexión. Con movimiento reducido, mostrar el resultado final de cada celebración sin animación.

**Criterio de salida** — Se puede completar cada habitación sin pistas y sin acertar una posición invisible de precisión. Ninguna alternativa ocupa el único espacio de otra pieza. Al cerrar una caja quedan visibles las demás. El progreso de una habitación no modifica el de otra. No hay sonido, anuncios, compras, vidas ni límite de tiempo para decorar.
