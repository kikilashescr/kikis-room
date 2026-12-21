// Each row maps a sprite crop (pixels) to its position in the attic (%).
// List supporting furniture before the pieces it unlocks.
const atticPieces = [
  ['rug', 'Alfombra', 'textiles', [378,85,360,252], [30,59,40,27]],
  ['bed', 'Cama', 'furniture', [14,0,348,366], [52,29,27,34]],
  ['table', 'Mesita', 'furniture', [780,64,248,280], [40,44,12,17]],
  ['books', 'Librero', 'furniture', [1115,20,308,344], [6,38,21,32]],
  ['pouf', 'Puf', 'furniture', [721,388,354,300], [23,64,15,16]],
  ['star', 'Cojín', 'textiles', [16,378,338,319], [58,36,9,12], 'bed'],
  ['bunny', 'Conejo', 'textiles', [378,370,326,334], [25,54,10,15], 'pouf'],
  ['slippers', 'Pantuflas', 'textiles', [1086,393,352,289], [62,63,10,10]],
  ['lamp', 'Lámpara', 'decor', [50,716,279,362], [42,33,8,15], 'table'],
  ['plant', 'Planta', 'decor', [369,705,332,371], [31,43,11,18]],
  ['mirror', 'Espejo', 'decor', [752,710,297,365], [78,31,11,19]],
  ['flowers', 'Tulipanes', 'decor', [1100,705,300,373], [13,30,8,14], 'books']
];
// Alternate floor positions keep the same size and stacking order.

// A piece specifies its sprite crop, room bounds (%), and optional support.
// An alternate can override the support, including null for a fixed surface.
const levels = [
  {
    id: 'atico', name: 'El rincón de Kiki', sheet: 'piezas', size: [1448,1086],
    intro: 'Abrí Muebles para comenzar.', ending: '¡Tu rincón está listo! Vamos a merendar.',
    boxes: { furniture: ['Muebles',0], textiles: ['Textiles',2], decor: ['Decoración',6] },
    alternatives: { slippers: [48,82], plant: [12,61] },
    pieces: atticPieces
  },
  {
    id: 'cafe', name: 'La Cafetería Mágica', sheet: 'cafe', size: [1254,1254],
    intro: '¡Hoy viene una amiga! ¿Preparamos la mesa junto a la ventana?',
    ending: '¡La merienda está lista! Hay luz en la tienda de enfrente.',
    boxes: { furniture: ['Muebles',0], kitchen: ['Cocina',2], tea: ['Merienda',6], magic: ['Encanto',10] },
    alternatives: { mint: [39,37], flags: [56,1], vase: [59,40,'counter'] },
    pieces: [
      ['table','Mesa','furniture',[28,57,260,240],[14,53,29,29]],
      ['counter','Mostrador','furniture',[314,92,313,198],[58,48,35,23]],
      ['case','Vitrina','furniture',[646,17,277,279],[39,42,20,29]],
      ['shelf','Repisa','furniture',[955,36,286,256],[63,15,24,25]],
      ['machine','Cafetera','kitchen',[36,324,245,300],[76,34,13,17],'counter'],
      ['beans','Café','kitchen',[352,340,235,276],[66,24,5,6],'shelf'],
      ['milk','Lechera','kitchen',[666,377,255,226],[69,44,6,8],'machine'],
      ['tray','Bandeja','kitchen',[943,373,311,228],[19,53,19,10],'table'],
      ['cups','Tazas','tea',[1,717,310,147],[22,49,13,8],'tray'],
      ['cookie','Galleta','tea',[337,658,263,248],[26,57,5,5],'tray'],
      ['cake','Tarta','tea',[631,642,304,271],[45,48,8,7],'case'],
      ['bread','Pan','tea',[942,638,310,287],[44,55,10,8],'case'],
      ['mint','Menta','magic',[12,945,270,301],[8,42,9,14]],
      ['flags','Guirnalda','magic',[312,1020,313,148],[12,21,32,12]],
      ['vase','Florero','magic',[644,946,266,302],[78,22,6,8],'shelf'],
      ['mat','Tapete','magic',[940,989,314,226],[38,78,24,14]]
    ]
  },
  {
    id: 'pociones', name: 'La Tienda de Pociones', sheet: 'pociones', size: [1122,1402],
    intro: 'La estrella se apagó. ¿Me ayudás a devolverle su brillo?',
    ending: '¡Volvió a brillar! ¿Ves la casita entre las estrellas?',
    boxes: { furniture: ['Muebles',0], workshop: ['Taller',3], glass: ['Cristales',7], garden: ['Jardín',11], light: ['Luz',15] },
    alternatives: { lavender: [31,32], fern: [85,58], globe: [11,39,null] },
    pieces: [
      ['desk','Mesa','furniture',[0,76,288,201],[14,59,31,25]],
      ['cabinet','Armario','furniture',[326,0,200,287],[40,16,23,47]],
      ['pedestal','Pedestal','furniture',[580,50,238,239],[66,60,18,23]],
      ['shelf','Estante','furniture',[837,108,285,141],[7,49,21,12]],
      ['stand','Atril','workshop',[11,304,253,253],[17,49,12,15],'desk'],
      ['book','Libro','workshop',[280,340,285,214],[16,51,14,11],'stand'],
      ['tray','Bandeja','workshop',[566,355,274,154],[31,59,12,6],'desk'],
      ['rack','Soporte','workshop',[846,360,269,151],[42,37,19,10],'cabinet'],
      ['moon','Luna','glass',[43,563,194,270],[43,34,5,10],'rack'],
      ['sun','Sol','glass',[322,562,196,270],[49,34,5,10],'rack'],
      ['cloud','Nube','glass',[602,562,194,270],[55,34,5,10],'rack'],
      ['sphere','Esfera','glass',[867,568,230,260],[33,51,8,11],'tray'],
      ['lavender','Lavanda','garden',[38,835,199,271],[27,32,7,15]],
      ['fern','Helecho','garden',[266,842,292,259],[4,56,12,18]],
      ['seeds','Semillas','garden',[563,852,270,246],[8,42,8,10],'shelf'],
      ['globe','Terrario','garden',[852,831,254,273],[19,40,8,12],'shelf'],
      ['base','Base','light',[0,1158,271,218],[68,57,14,9],'pedestal'],
      ['jar','Frasco','light',[287,1106,267,293],[69,44,12,18],'base'],
      ['wish','Estrella','light',[572,1130,241,223],[71,49,8,10],'jar'],
      ['lid','Tapón','light',[878,1118,204,275],[72,36,6,10],'wish']
    ]
  },
  {
    id: 'jardin', name: 'El Jardín de las Mariposas', sheet: 'jardin-piezas', size: [1261,1247],
    intro: 'El jardín necesita un poco de cariño. ¿Lo preparamos para las mariposas?',
    ending: '¡El jardín está lleno de vida! Chester encontró su rincón favorito.',
    boxes: { furniture: ['Muebles',0], garden: ['Jardinería',2], picnic: ['Picnic',6], butterflies: ['Mariposas',10] },
    alternatives: { gloves: [67,72], plant: [76,37], blanket: [43,70] },
    pieces: [
      ['bench','Banco','furniture',[0,0,315,312],[14,48,25,22]],
      ['table','Mesa de té','furniture',[315,0,315,312],[39,52,22,19]],
      ['trellis','Arco de rosas','furniture',[630,0,315,312],[27,19,22,25]],
      ['watering','Regadera','furniture',[945,0,315,312],[66,59,9,13]],
      ['fountain','Fuente','garden',[0,312,315,312],[74,50,18,18]],
      ['wheelbarrow','Carretilla','garden',[315,312,315,312],[8,59,20,17]],
      ['tools','Herramientas','garden',[630,312,315,312],[18,72,12,12]],
      ['gloves','Guantes','garden',[945,312,315,312],[55,72,10,9]],
      ['birdhouse','Casita de pájaros','picnic',[0,624,315,312],[9,32,11,17]],
      ['butterfly','Mariposario','picnic',[315,624,315,312],[50,30,16,20]],
      ['plant','Plantita','picnic',[630,624,315,312],[84,38,9,15]],
      ['seeds','Semillas','picnic',[945,624,315,312],[61,22,9,10]],
      ['chester','Chester','butterflies',[0,936,315,311],[63,65,12,16]],
      ['blanket','Manta','butterflies',[315,936,315,311],[36,70,26,14]],
      ['berries','Fresas','butterflies',[630,936,315,311],[49,61,13,12]],
      ['flags','Banderines','butterflies',[945,936,315,311],[34,10,35,10]]
    ]
  }
];
