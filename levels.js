// Kiki's Room — Schema-driven level configuration system.
// Exposes window.KikiLevels and preserves global `levels` for backward compatibility.

const KikiLevels = (() => {
  const DEFAULT_SCENE = {
    image: '',
    alt: '',
    bgPosition: 'center center',
    bgSize: 'cover',
    thumbPosition: 'center center',
    thumbSize: 'cover',
    aspectRatio: '3 / 2',
    celebration: 'sparkles'
  };

  function isFiniteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
  }

  function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
  }

  function normalizeBoxes(rawBoxes) {
    const entries = [];
    if (Array.isArray(rawBoxes)) {
      for (const entry of rawBoxes) {
        if (!entry || typeof entry !== 'object') continue;
        entries.push({
          id: String(entry.id ?? '').trim(),
          label: String(entry.label ?? '').trim(),
          unlockAt: Number(entry.unlockAt ?? 0)
        });
      }
    } else if (rawBoxes && typeof rawBoxes === 'object') {
      for (const [id, value] of Object.entries(rawBoxes)) {
        if (Array.isArray(value)) {
          entries.push({
            id: String(id).trim(),
            label: String(value[0] ?? '').trim(),
            unlockAt: Number(value[1] ?? 0)
          });
        } else if (value && typeof value === 'object') {
          entries.push({
            id: String(value.id ?? id).trim(),
            label: String(value.label ?? '').trim(),
            unlockAt: Number(value.unlockAt ?? 0)
          });
        }
      }
    }

    const boxes = {};
    const boxTotals = {};
    const boxList = entries.map(entry => {
      boxes[entry.id] = [entry.label, entry.unlockAt];
      boxTotals[entry.id] = 0;
      return {
        id: entry.id,
        label: entry.label,
        unlockAt: entry.unlockAt,
        total: 0
      };
    });

    return { boxes, boxList, boxTotals };
  }

  function normalizePiece(rawPiece) {
    if (Array.isArray(rawPiece)) {
      const [id, label, box, crop, bounds, support = null, extras = null] = rawPiece;
      const meta = extras && typeof extras === 'object' ? extras : {};
      return {
        id: String(id ?? '').trim(),
        label: String(label ?? '').trim(),
        box: String(box ?? '').trim(),
        crop: Array.isArray(crop) ? crop.slice(0, 4).map(Number) : null,
        image: isNonEmptyString(meta.image) ? meta.image.trim() : null,
        fit: ['fill', 'repeat-x'].includes(meta.fit) ? meta.fit : 'contain',
        bounds: Array.isArray(bounds) ? bounds.slice(0, 4).map(Number) : null,
        support: isNonEmptyString(support) ? support.trim() : null,
        zIndex: isFiniteNumber(meta.zIndex) ? meta.zIndex : null,
        wrongMessage: isNonEmptyString(meta.wrongMessage) ? meta.wrongMessage.trim() : null,
        missingSupportMessage: isNonEmptyString(meta.missingSupportMessage)
          ? meta.missingSupportMessage.trim()
          : null
      };
    }

    const piece = rawPiece && typeof rawPiece === 'object' ? rawPiece : {};
    return {
      id: String(piece.id ?? '').trim(),
      label: String(piece.label ?? '').trim(),
      box: String(piece.box ?? '').trim(),
      crop: Array.isArray(piece.crop) ? piece.crop.slice(0, 4).map(Number) : null,
      image: isNonEmptyString(piece.image) ? piece.image.trim() : null,
      fit: ['fill', 'repeat-x'].includes(piece.fit) ? piece.fit : 'contain',
      bounds: Array.isArray(piece.bounds) ? piece.bounds.slice(0, 4).map(Number) : null,
      support: isNonEmptyString(piece.support) ? piece.support.trim() : null,
      zIndex: isFiniteNumber(piece.zIndex) ? piece.zIndex : null,
      wrongMessage: isNonEmptyString(piece.wrongMessage) ? piece.wrongMessage.trim() : null,
      missingSupportMessage: isNonEmptyString(piece.missingSupportMessage)
        ? piece.missingSupportMessage.trim()
        : null
    };
  }

  function toPieceTuple(piece) {
    const tuple = [piece.id, piece.label, piece.box, piece.crop, piece.bounds];
    if (piece.support) tuple.push(piece.support);
    return tuple;
  }

  function normalizeScene(rawScene, fallbackAlt) {
    const scene = rawScene && typeof rawScene === 'object' ? rawScene : {};
    const bgPosition = isNonEmptyString(scene.bgPosition)
      ? scene.bgPosition.trim()
      : DEFAULT_SCENE.bgPosition;
    const bgSize = isNonEmptyString(scene.bgSize)
      ? scene.bgSize.trim()
      : DEFAULT_SCENE.bgSize;

    return {
      image: isNonEmptyString(scene.image) ? scene.image.trim() : DEFAULT_SCENE.image,
      thumbImage: isNonEmptyString(scene.thumbImage) ? scene.thumbImage.trim() : '',
      alt: typeof scene.alt === 'string' ? scene.alt.trim() : (fallbackAlt || ''),
      bgPosition,
      bgSize,
      thumbPosition: isNonEmptyString(scene.thumbPosition)
        ? scene.thumbPosition.trim()
        : bgPosition,
      thumbSize: isNonEmptyString(scene.thumbSize)
        ? scene.thumbSize.trim()
        : bgSize,
      aspectRatio: isNonEmptyString(scene.aspectRatio)
        ? scene.aspectRatio.trim()
        : DEFAULT_SCENE.aspectRatio,
      celebration: isNonEmptyString(scene.celebration)
        ? scene.celebration.trim()
        : DEFAULT_SCENE.celebration
    };
  }

  function normalizeCompanions(rawCompanions) {
    if (!Array.isArray(rawCompanions)) return [];
    return rawCompanions.map(raw => {
      const comp = raw && typeof raw === 'object' ? raw : {};
      return {
        id: isNonEmptyString(comp.id) ? comp.id.trim() : 'companion',
        alt: typeof comp.alt === 'string' ? comp.alt.trim() : '',
        image: isNonEmptyString(comp.image) ? comp.image.trim() : '',
        bgPosition: isNonEmptyString(comp.bgPosition) ? comp.bgPosition.trim() : 'center center',
        bgSize: isNonEmptyString(comp.bgSize) ? comp.bgSize.trim() : 'contain',
        left: Number(comp.left),
        bottom: Number(comp.bottom),
        height: Number(comp.height),
        aspectRatio: isNonEmptyString(comp.aspectRatio) ? comp.aspectRatio.trim() : '2 / 3',
        flipX: Boolean(comp.flipX)
      };
    });
  }

  function normalizeClue(rawClue) {
    if (!rawClue || typeof rawClue !== 'object') return null;
    return {
      pieceId: isNonEmptyString(rawClue.pieceId) ? rawClue.pieceId.trim() : '',
      buttonLabel: isNonEmptyString(rawClue.buttonLabel) ? rawClue.buttonLabel.trim() : '',
      message: isNonEmptyString(rawClue.message) ? rawClue.message.trim() : ''
    };
  }

  function normalizeAlternatives(rawAlternatives) {
    const alternatives = {};
    if (!rawAlternatives || typeof rawAlternatives !== 'object') return alternatives;
    for (const [pieceId, spec] of Object.entries(rawAlternatives)) {
      if (!Array.isArray(spec)) {
        alternatives[pieceId] = spec;
        continue;
      }
      const normalized = [Number(spec[0]), Number(spec[1])];
      if (spec.length >= 3) {
        normalized.push(spec[2] === null || spec[2] === '' ? null : String(spec[2]).trim());
      }
      alternatives[pieceId] = normalized;
    }
    return alternatives;
  }

  function validateLevel(level) {
    const errors = [];
    const prefix = `Nivel "${level?.id || '(sin id)'}"`;

    if (!level || typeof level !== 'object') {
      return { valid: false, errors: ['Configuración de nivel inválida (se esperaba un objeto).'] };
    }
    if (!isNonEmptyString(level.id)) errors.push(`${prefix}: falta un id válido.`);
    if (!isNonEmptyString(level.name)) errors.push(`${prefix}: falta un nombre válido.`);
    if (!isNonEmptyString(level.intro)) errors.push(`${prefix}: falta el texto intro.`);
    if (!isNonEmptyString(level.ending)) errors.push(`${prefix}: falta el texto ending.`);
    if (!isNonEmptyString(level.nextLabel)) errors.push(`${prefix}: falta un nextLabel no vacío.`);

    // Validate sprite sheet dimensions
    const hasValidSize = Array.isArray(level.size) &&
      level.size.length === 2 &&
      isFiniteNumber(level.size[0]) && level.size[0] > 0 &&
      isFiniteNumber(level.size[1]) && level.size[1] > 0;
    if (!hasValidSize) {
      errors.push(`${prefix}: size debe ser [ancho, alto] con valores positivos.`);
    }

    // Validate scene config
    const scene = level.scene;
    if (!scene || typeof scene !== 'object') {
      errors.push(`${prefix}: falta la configuración de scene.`);
    } else {
      if (!isNonEmptyString(scene.image)) errors.push(`${prefix}: scene.image es obligatorio.`);
      if (typeof scene.alt !== 'string') errors.push(`${prefix}: scene.alt debe ser una cadena.`);
      if (!isNonEmptyString(scene.bgPosition)) errors.push(`${prefix}: scene.bgPosition inválido.`);
      if (!isNonEmptyString(scene.bgSize)) errors.push(`${prefix}: scene.bgSize inválido.`);
      if (!isNonEmptyString(scene.thumbPosition)) errors.push(`${prefix}: scene.thumbPosition inválido.`);
      if (!isNonEmptyString(scene.thumbSize)) errors.push(`${prefix}: scene.thumbSize inválido.`);
      if (!isNonEmptyString(scene.aspectRatio)) errors.push(`${prefix}: scene.aspectRatio inválido.`);
      if (!isNonEmptyString(scene.celebration)) errors.push(`${prefix}: scene.celebration inválido.`);
    }

    // Validate companions
    if (!Array.isArray(level.companions)) {
      errors.push(`${prefix}: companions debe ser un arreglo.`);
    } else {
      const companionIds = new Set();
      for (const comp of level.companions) {
        if (!isNonEmptyString(comp.id)) {
          errors.push(`${prefix}: companion sin id.`);
        } else if (companionIds.has(comp.id)) {
          errors.push(`${prefix}: companion id duplicado "${comp.id}".`);
        } else {
          companionIds.add(comp.id);
        }
        if (!isNonEmptyString(comp.image)) {
          errors.push(`${prefix}: companion "${comp.id}" sin imagen.`);
        }
        if (!isFiniteNumber(comp.left) || !isFiniteNumber(comp.bottom) ||
            !isFiniteNumber(comp.height) || comp.height <= 0) {
          errors.push(`${prefix}: companion "${comp.id}" tiene coordenadas o altura inválidas.`);
        }
        if (!isNonEmptyString(comp.aspectRatio)) {
          errors.push(`${prefix}: companion "${comp.id}" sin aspectRatio.`);
        }
      }
    }

    // Validate boxes
    if (!Array.isArray(level.boxList) || level.boxList.length === 0) {
      errors.push(`${prefix}: debe definir al menos una caja.`);
    }
    const boxIds = new Set();
    const pieceCount = Array.isArray(level.pieceList) ? level.pieceList.length : 0;
    for (const box of level.boxList || []) {
      if (!isNonEmptyString(box.id)) {
        errors.push(`${prefix}: hay una caja sin id.`);
      } else if (boxIds.has(box.id)) {
        errors.push(`${prefix}: caja duplicada "${box.id}".`);
      } else {
        boxIds.add(box.id);
      }
      if (!isNonEmptyString(box.label)) {
        errors.push(`${prefix}: caja "${box.id}" sin etiqueta.`);
      }
      if (!isFiniteNumber(box.unlockAt) || box.unlockAt < 0 || !Number.isInteger(box.unlockAt)) {
        errors.push(`${prefix}: caja "${box.id}" tiene unlockAt inválido (${box.unlockAt}).`);
      } else if (pieceCount > 0 && box.unlockAt >= pieceCount) {
        errors.push(`${prefix}: caja "${box.id}" tiene unlockAt (${box.unlockAt}) mayor o igual al total de piezas (${pieceCount}).`);
      }
      if (!isFiniteNumber(box.total) || box.total <= 0) {
        errors.push(`${prefix}: caja "${box.id}" no tiene piezas asignadas.`);
      }
      if (level.boxTotals?.[box.id] !== box.total) {
        errors.push(`${prefix}: boxTotals["${box.id}"] no coincide con boxList.`);
      }
    }

    // Validate pieces
    if (!Array.isArray(level.pieceList) || level.pieceList.length === 0) {
      errors.push(`${prefix}: debe definir al menos una pieza.`);
    }

    const pieceMap = new Map();
    const pieceOrder = new Map();
    let usesSpriteSheet = false;

    for (let i = 0; i < (level.pieceList || []).length; i++) {
      const piece = level.pieceList[i];
      const pLabel = `${prefix} · pieza "${piece?.id || '#' + i}"`;

      if (!isNonEmptyString(piece.id)) {
        errors.push(`${pLabel}: falta id.`);
      } else if (pieceMap.has(piece.id)) {
        errors.push(`${pLabel}: id de pieza duplicado.`);
      } else {
        pieceMap.set(piece.id, piece);
        pieceOrder.set(piece.id, i);
      }

      if (!isNonEmptyString(piece.label)) {
        errors.push(`${pLabel}: falta label.`);
      }
      if (!boxIds.has(piece.box)) {
        errors.push(`${pLabel}: box "${piece.box}" no existe en boxes.`);
      }

      // Bounds validation (0..100%)
      const bounds = piece.bounds;
      if (!Array.isArray(bounds) || bounds.length !== 4 || !bounds.every(isFiniteNumber)) {
        errors.push(`${pLabel}: bounds debe ser [left, top, width, height].`);
      } else {
        const [left, top, width, height] = bounds;
        if (width <= 0 || height <= 0 || left < 0 || top < 0 ||
            left + width > 100 || top + height > 100) {
          errors.push(`${pLabel}: bounds [${bounds.join(', ')}] fuera del rango 0..100%.`);
        }
      }

      // Sprite crop vs standalone image validation
      if (piece.image === null) {
        usesSpriteSheet = true;
        const crop = piece.crop;
        if (!Array.isArray(crop) || crop.length !== 4 || !crop.every(isFiniteNumber)) {
          errors.push(`${pLabel}: falta crop válido [x, y, w, h] cuando image es null.`);
        } else if (hasValidSize) {
          const [x, y, w, h] = crop;
          if (w <= 0 || h <= 0 || x < 0 || y < 0 ||
              x + w > level.size[0] || y + h > level.size[1]) {
            errors.push(
              `${pLabel}: crop [${crop.join(', ')}] excede el tamaño de hoja [${level.size.join(', ')}].`
            );
          }
        }
      } else if (!isNonEmptyString(piece.image)) {
        errors.push(`${pLabel}: image debe ser una ruta no vacía o null.`);
      }

      if (piece.zIndex !== null && !isFiniteNumber(piece.zIndex)) {
        errors.push(`${pLabel}: zIndex debe ser un número finito o null.`);
      }
    }

    if (usesSpriteSheet && !isNonEmptyString(level.sheet)) {
      errors.push(`${prefix}: falta sheet para piezas que usan recorte de sprites.`);
    }

    // Validate support references, ordering, and absence of cycles
    const supportEdges = new Map();
    for (const piece of level.pieceList || []) {
      const deps = new Set();
      if (piece.support !== null) {
        if (piece.support === piece.id) {
          errors.push(`${prefix} · pieza "${piece.id}": no puede depender de sí misma.`);
        } else if (!pieceMap.has(piece.support)) {
          errors.push(`${prefix} · pieza "${piece.id}": support "${piece.support}" no existe.`);
        } else {
          deps.add(piece.support);
          if (pieceOrder.get(piece.support) > pieceOrder.get(piece.id)) {
            errors.push(
              `${prefix} · pieza "${piece.id}": su soporte "${piece.support}" debe declararse antes en pieceList.`
            );
          }
        }
      }
      supportEdges.set(piece.id, deps);
    }

    // Validate alternatives bounds and supports
    if (level.alternatives && typeof level.alternatives === 'object') {
      for (const [pieceId, alt] of Object.entries(level.alternatives)) {
        const altLabel = `${prefix} · alternativa "${pieceId}"`;
        const piece = pieceMap.get(pieceId);
        if (!piece) {
          errors.push(`${altLabel}: refiere a una pieza inexistente.`);
          continue;
        }
        if (!Array.isArray(alt) || alt.length < 2 || alt.length > 3 ||
            !isFiniteNumber(alt[0]) || !isFiniteNumber(alt[1])) {
          errors.push(`${altLabel}: debe ser [left, top] o [left, top, support].`);
          continue;
        }
        if (Array.isArray(piece.bounds) && piece.bounds.length === 4) {
          const [altLeft, altTop] = alt;
          const [, , width, height] = piece.bounds;
          if (altLeft < 0 || altTop < 0 || altLeft + width > 100 || altTop + height > 100) {
            errors.push(
              `${altLabel}: posición [${altLeft}, ${altTop}] con tamaño [${width}, ${height}] sale del rango 0..100%.`
            );
          }
        }
        if (alt.length === 3 && alt[2] !== null) {
          const altSupport = alt[2];
          if (!isNonEmptyString(altSupport)) {
            errors.push(`${altLabel}: support alternativo inválido.`);
          } else if (altSupport === pieceId) {
            errors.push(`${altLabel}: support alternativo no puede ser la propia pieza.`);
          } else if (!pieceMap.has(altSupport)) {
            errors.push(`${altLabel}: support alternativo "${altSupport}" no existe.`);
          } else {
            supportEdges.get(pieceId)?.add(altSupport);
            if (pieceOrder.get(altSupport) > pieceOrder.get(pieceId)) {
              errors.push(
                `${altLabel}: su soporte alternativo "${altSupport}" debe declararse antes en pieceList.`
              );
            }
          }
        }
      }
    }

    // Explicit cycle detection across primary and alternative support edges
    const visitState = new Map(); // 0 = unvisited, 1 = visiting, 2 = visited
    function hasCycle(nodeId, stack) {
      visitState.set(nodeId, 1);
      for (const dep of supportEdges.get(nodeId) || []) {
        const state = visitState.get(dep) || 0;
        if (state === 1) {
          errors.push(`${prefix}: ciclo de soportes detectado (${[...stack, dep].join(' -> ')}).`);
          return true;
        }
        if (state === 0 && hasCycle(dep, [...stack, dep])) {
          return true;
        }
      }
      visitState.set(nodeId, 2);
      return false;
    }
    for (const id of pieceMap.keys()) {
      if ((visitState.get(id) || 0) === 0) {
        hasCycle(id, [id]);
      }
    }

    // Validate clue reference
    if (level.clue !== null) {
      if (!pieceMap.has(level.clue.pieceId)) {
        errors.push(`${prefix}: clue.pieceId "${level.clue.pieceId}" no existe en pieceList.`);
      }
      if (!isNonEmptyString(level.clue.buttonLabel)) {
        errors.push(`${prefix}: clue.buttonLabel es obligatorio.`);
      }
      if (!isNonEmptyString(level.clue.message)) {
        errors.push(`${prefix}: clue.message es obligatorio.`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  function defineLevel(rawConfig, options = {}) {
    const config = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
    const { boxes, boxList, boxTotals } = normalizeBoxes(config.boxes);
    const rawPieces = Array.isArray(config.pieceList)
      ? config.pieceList
      : Array.isArray(config.pieces)
        ? config.pieces
        : [];
    const pieceList = rawPieces.map(normalizePiece);

    for (const piece of pieceList) {
      if (Object.prototype.hasOwnProperty.call(boxTotals, piece.box)) {
        boxTotals[piece.box] += 1;
      }
    }
    for (const box of boxList) {
      box.total = boxTotals[box.id] || 0;
    }

    const normalized = {
      id: isNonEmptyString(config.id) ? config.id.trim() : '',
      name: isNonEmptyString(config.name) ? config.name.trim() : '',
      sheet: isNonEmptyString(config.sheet) ? config.sheet.trim() : '',
      size: Array.isArray(config.size) ? config.size.slice(0, 2).map(Number) : [0, 0],
      intro: isNonEmptyString(config.intro) ? config.intro.trim() : '',
      ending: isNonEmptyString(config.ending) ? config.ending.trim() : '',
      nextLabel: isNonEmptyString(config.nextLabel) ? config.nextLabel.trim() : '',
      scene: normalizeScene(config.scene, config.name),
      companions: normalizeCompanions(config.companions),
      clue: normalizeClue(config.clue),
      boxes,
      boxList,
      boxTotals,
      alternatives: normalizeAlternatives(config.alternatives),
      pieceList,
      pieces: pieceList.map(toPieceTuple)
    };

    if (options.validate !== false) {
      const check = validateLevel(normalized);
      if (!check.valid) {
        throw new Error(`KikiLevels.defineLevel falló:\n- ${check.errors.join('\n- ')}`);
      }
    }

    return normalized;
  }

  const levels = [
    defineLevel({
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
      clue: null,
      boxes: {
        furniture: ['Muebles', 0],
        textiles: ['Textiles', 2],
        decor: ['Decoración', 6]
      },
      alternatives: {
        slippers: [48, 82],
        plant: [12, 61]
      },
      pieces: [
        { id: 'rug', label: 'Alfombra', box: 'textiles', crop: [378, 85, 360, 252], bounds: [30, 59, 40, 27] },
        { id: 'bed', label: 'Cama', box: 'furniture', crop: [14, 0, 348, 366], bounds: [52, 29, 27, 34] },
        { id: 'table', label: 'Mesita', box: 'furniture', crop: [780, 64, 248, 280], bounds: [40, 44, 12, 17] },
        { id: 'books', label: 'Librero', box: 'furniture', crop: [1115, 20, 308, 344], bounds: [6, 38, 21, 32] },
        { id: 'pouf', label: 'Puf', box: 'furniture', crop: [721, 388, 354, 300], bounds: [23, 64, 15, 16] },
        { id: 'star', label: 'Cojín', box: 'textiles', crop: [16, 378, 338, 319], bounds: [58, 36, 9, 12], support: 'bed' },
        { id: 'bunny', label: 'Conejo', box: 'textiles', crop: [378, 370, 326, 334], bounds: [25, 54, 10, 15], support: 'pouf' },
        { id: 'slippers', label: 'Pantuflas', box: 'textiles', crop: [1086, 393, 352, 289], bounds: [62, 63, 10, 10] },
        { id: 'lamp', label: 'Lámpara', box: 'decor', crop: [50, 716, 279, 362], bounds: [42, 33, 8, 15], support: 'table' },
        { id: 'plant', label: 'Planta', box: 'decor', crop: [369, 705, 332, 371], bounds: [31, 43, 11, 18] },
        { id: 'mirror', label: 'Espejo', box: 'decor', crop: [752, 710, 297, 365], bounds: [78, 31, 11, 19] },
        { id: 'flowers', label: 'Tulipanes', box: 'decor', crop: [1100, 705, 300, 373], bounds: [13, 30, 8, 14], support: 'books' }
      ]
    }),
    defineLevel({
      id: 'cafe',
      name: 'La Cafetería Mágica',
      sheet: 'cafe',
      size: [1254, 1254],
      intro: '¡Hoy viene una amiga! ¿Preparamos la mesa junto a la ventana?',
      ending: '¡La merienda está lista! Hay luz en la tienda de enfrente.',
      nextLabel: 'Visitar la tienda',
      scene: {
        image: 'generated_images/locales.png',
        alt: 'Cafetería mágica en una tarde de lluvia',
        bgPosition: 'center top',
        bgSize: '100% 200%',
        thumbPosition: 'center top',
        thumbSize: '100% 200%',
        aspectRatio: '3 / 2',
        celebration: 'hearts'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en la cafetería',
          image: 'generated_images/kiki-locales.png',
          bgPosition: 'left center',
          bgSize: '200% 100%',
          left: 77,
          bottom: 22,
          height: 29,
          aspectRatio: '724 / 1086',
          flipX: true
        }
      ],
      clue: null,
      boxes: {
        furniture: ['Muebles', 0],
        kitchen: ['Cocina', 2],
        tea: ['Merienda', 6],
        magic: ['Encanto', 10]
      },
      alternatives: {
        mint: [39, 37],
        flags: [56, 1],
        vase: [59, 40, 'counter']
      },
      pieces: [
        { id: 'table', label: 'Mesa', box: 'furniture', crop: [28, 57, 260, 240], bounds: [14, 53, 29, 29] },
        { id: 'counter', label: 'Mostrador', box: 'furniture', crop: [314, 92, 313, 198], bounds: [58, 48, 35, 23] },
        { id: 'case', label: 'Vitrina', box: 'furniture', crop: [646, 17, 277, 279], bounds: [39, 42, 20, 29] },
        { id: 'shelf', label: 'Repisa', box: 'furniture', crop: [955, 36, 286, 256], bounds: [63, 15, 24, 25] },
        { id: 'machine', label: 'Cafetera', box: 'kitchen', crop: [36, 324, 245, 300], bounds: [76, 34, 13, 17], support: 'counter' },
        { id: 'beans', label: 'Café', box: 'kitchen', crop: [352, 340, 235, 276], bounds: [66, 24, 5, 6], support: 'shelf' },
        { id: 'milk', label: 'Lechera', box: 'kitchen', crop: [666, 377, 255, 226], bounds: [69, 44, 6, 8], support: 'machine' },
        { id: 'tray', label: 'Bandeja', box: 'kitchen', crop: [943, 373, 311, 228], bounds: [19, 53, 19, 10], support: 'table' },
        {
          id: 'cups',
          label: 'Tazas',
          box: 'tea',
          crop: [1, 717, 310, 147],
          bounds: [22, 49, 13, 8],
          support: 'tray',
          missingSupportMessage: '¿En qué podríamos servir la merienda? Primero colocá «Bandeja» de la caja Cocina.'
        },
        {
          id: 'cookie',
          label: 'Galleta',
          box: 'tea',
          crop: [337, 658, 263, 248],
          bounds: [26, 57, 5, 5],
          support: 'tray',
          wrongMessage: 'Esa galleta la guardé para mi amiga.',
          missingSupportMessage: '¿En qué podríamos servir la merienda? Primero colocá «Bandeja» de la caja Cocina.'
        },
        { id: 'cake', label: 'Tarta', box: 'tea', crop: [631, 642, 304, 271], bounds: [45, 48, 8, 7], support: 'case' },
        { id: 'bread', label: 'Pan', box: 'tea', crop: [942, 638, 310, 287], bounds: [44, 55, 10, 8], support: 'case' },
        { id: 'mint', label: 'Menta', box: 'magic', crop: [12, 945, 270, 301], bounds: [8, 42, 9, 14] },
        { id: 'flags', label: 'Guirnalda', box: 'magic', crop: [312, 1020, 313, 148], bounds: [12, 21, 32, 12] },
        { id: 'vase', label: 'Florero', box: 'magic', crop: [644, 946, 266, 302], bounds: [78, 22, 6, 8], support: 'shelf' },
        { id: 'mat', label: 'Tapete', box: 'magic', crop: [940, 989, 314, 226], bounds: [38, 78, 24, 14] }
      ]
    }),
    defineLevel({
      id: 'pociones',
      name: 'La Tienda de Pociones',
      sheet: 'pociones',
      size: [1122, 1402],
      intro: 'La estrella se apagó. ¿Me ayudás a devolverle su brillo?',
      ending: '¡Volvió a brillar! ¿Ves el jardín entre las estrellas?',
      nextLabel: 'Visitar el jardín',
      scene: {
        image: 'generated_images/locales.png',
        alt: 'Tienda de pociones al anochecer',
        bgPosition: 'center bottom',
        bgSize: '100% 200%',
        thumbPosition: 'center bottom',
        thumbSize: '100% 200%',
        aspectRatio: '3 / 2',
        celebration: 'constellation'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en la tienda de pociones',
          image: 'generated_images/kiki-locales.png',
          bgPosition: 'right center',
          bgSize: '200% 100%',
          left: 51,
          bottom: 14,
          height: 25,
          aspectRatio: '724 / 1086',
          flipX: true
        }
      ],
      clue: {
        pieceId: 'book',
        buttonLabel: 'Consultar el libro',
        message: 'De izquierda a derecha: luna, sol y nube. Guardá la estrella antes de tapar el frasco.'
      },
      boxes: {
        furniture: ['Muebles', 0],
        workshop: ['Taller', 3],
        glass: ['Cristales', 7],
        garden: ['Jardín', 11],
        light: ['Luz', 15]
      },
      alternatives: {
        lavender: [31, 32],
        fern: [85, 58],
        globe: [11, 39, null]
      },
      pieces: [
        { id: 'desk', label: 'Mesa', box: 'furniture', crop: [0, 76, 288, 201], bounds: [14, 59, 31, 25] },
        { id: 'cabinet', label: 'Armario', box: 'furniture', crop: [326, 0, 200, 287], bounds: [40, 16, 23, 47] },
        { id: 'pedestal', label: 'Pedestal', box: 'furniture', crop: [580, 50, 238, 239], bounds: [66, 60, 18, 23] },
        { id: 'shelf', label: 'Estante', box: 'furniture', crop: [837, 108, 285, 141], bounds: [7, 49, 21, 12] },
        { id: 'stand', label: 'Atril', box: 'workshop', crop: [11, 304, 253, 253], bounds: [17, 49, 12, 15], support: 'desk' },
        { id: 'book', label: 'Libro', box: 'workshop', crop: [280, 340, 285, 214], bounds: [16, 51, 14, 11], support: 'stand' },
        { id: 'tray', label: 'Bandeja', box: 'workshop', crop: [566, 355, 274, 154], bounds: [31, 59, 12, 6], support: 'desk' },
        { id: 'rack', label: 'Soporte', box: 'workshop', crop: [846, 360, 269, 151], bounds: [42, 37, 19, 10], support: 'cabinet' },
        { id: 'moon', label: 'Luna', box: 'glass', crop: [43, 563, 194, 270], bounds: [43, 34, 5, 10], support: 'rack' },
        { id: 'sun', label: 'Sol', box: 'glass', crop: [322, 562, 196, 270], bounds: [49, 34, 5, 10], support: 'rack' },
        { id: 'cloud', label: 'Nube', box: 'glass', crop: [602, 562, 194, 270], bounds: [55, 34, 5, 10], support: 'rack' },
        { id: 'sphere', label: 'Esfera', box: 'glass', crop: [867, 568, 230, 260], bounds: [33, 51, 8, 11], support: 'tray' },
        { id: 'lavender', label: 'Lavanda', box: 'garden', crop: [38, 835, 199, 271], bounds: [27, 32, 7, 15] },
        { id: 'fern', label: 'Helecho', box: 'garden', crop: [266, 842, 292, 259], bounds: [4, 56, 12, 18] },
        { id: 'seeds', label: 'Semillas', box: 'garden', crop: [563, 852, 270, 246], bounds: [8, 42, 8, 10], support: 'shelf' },
        { id: 'globe', label: 'Terrario', box: 'garden', crop: [852, 831, 254, 273], bounds: [19, 40, 8, 12], support: 'shelf' },
        { id: 'base', label: 'Base', box: 'light', crop: [0, 1158, 271, 218], bounds: [68, 57, 14, 9], support: 'pedestal' },
        { id: 'jar', label: 'Frasco', box: 'light', crop: [287, 1106, 267, 293], bounds: [69, 44, 12, 18], support: 'base' },
        { id: 'wish', label: 'Estrella', box: 'light', crop: [572, 1130, 241, 223], bounds: [71, 49, 8, 10], support: 'jar' },
        {
          id: 'lid',
          label: 'Tapón',
          box: 'light',
          crop: [878, 1118, 204, 275],
          bounds: [72, 36, 6, 10],
          support: 'wish',
          missingSupportMessage: 'Creo que todavía falta algo que brille. Primero colocá «Estrella» de la caja Luz.'
        }
      ]
    }),
    defineLevel({
      id: 'jardin',
      name: 'El Jardín de las Mariposas',
      sheet: 'jardin-piezas',
      size: [1261, 1247],
      intro: 'El jardín necesita un poco de cariño. ¿Lo preparamos para las mariposas?',
      ending: '¡El jardín está lleno de vida! ¿Subimos a la biblioteca de las nubes?',
      nextLabel: 'Visitar la biblioteca',
      scene: {
        image: 'generated_images/jardin-mariposas.png',
        alt: 'Jardín luminoso preparado para las mariposas',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'butterflies'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en el jardín',
          image: 'generated_images/kiki-outfits-1.png',
          bgPosition: '0% 0%',
          bgSize: '200% 200%',
          left: 76,
          bottom: 25,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        }
      ],
      clue: null,
      boxes: {
        furniture: ['Muebles', 0],
        garden: ['Jardinería', 2],
        picnic: ['Picnic', 6],
        butterflies: ['Mariposas', 10]
      },
      alternatives: {
        gloves: [29, 71],
        plant: [33, 35],
        blanket: [39, 64]
      },
      pieces: [
        { id: 'bench', label: 'Banco', box: 'furniture', crop: [0, 0, 315, 312], bounds: [18, 41, 22, 20] },
        { id: 'table', label: 'Mesa de té', box: 'furniture', crop: [315, 0, 315, 312], bounds: [39, 47, 19, 17] },
        { id: 'trellis', label: 'Arco de rosas', box: 'furniture', crop: [630, 0, 315, 312], bounds: [39, 14, 22, 28] },
        { id: 'watering', label: 'Regadera', box: 'furniture', crop: [945, 0, 315, 312], bounds: [70, 48, 8, 11] },
        { id: 'fountain', label: 'Fuente', box: 'garden', crop: [0, 312, 315, 312], bounds: [77, 33, 16, 16] },
        { id: 'wheelbarrow', label: 'Carretilla', box: 'garden', crop: [315, 312, 315, 312], bounds: [13, 55, 18, 16] },
        { id: 'tools', label: 'Herramientas', box: 'garden', crop: [630, 312, 315, 312], bounds: [25, 62, 10, 10] },
        { id: 'gloves', label: 'Guantes', box: 'garden', crop: [945, 312, 315, 312], bounds: [55, 70, 8.5, 8] },
        { id: 'birdhouse', label: 'Casita de pájaros', box: 'picnic', crop: [0, 624, 315, 312], bounds: [10, 33, 9, 16] },
        { id: 'butterfly', label: 'Mariposario', box: 'picnic', crop: [315, 624, 315, 312], bounds: [57, 36, 14, 19] },
        { id: 'plant', label: 'Plantita', box: 'picnic', crop: [630, 624, 315, 312], bounds: [70, 36, 7.5, 12] },
        { id: 'seeds', label: 'Semillas', box: 'picnic', crop: [945, 624, 315, 312], bounds: [28, 70, 8, 9] },
        { id: 'blanket', label: 'Manta', box: 'butterflies', crop: [315, 936, 315, 311], bounds: [37, 65, 25, 15] },
        { id: 'berries', label: 'Fresas', box: 'butterflies', crop: [630, 936, 315, 311], bounds: [44, 65, 11, 10] },
        { id: 'chester', label: 'Chester', box: 'butterflies', crop: null, image: 'generated_images/chester.png', bounds: [62, 60, 12, 15] },
        { id: 'flags', label: 'Banderines', box: 'butterflies', crop: [945, 936, 315, 311], bounds: [37.5, 8, 25, 10] }
      ]
    }),
    defineLevel({
      id: 'biblioteca',
      name: 'La Biblioteca de las Nubes',
      sheet: 'biblioteca-piezas',
      size: [864, 1152],
      intro: '¡Las nubes trajeron libros nuevos! ¿Ordenamos nuestro rincón de lectura?',
      ending: '¡Qué rincón más tranquilo! Ya veo el lago a lo lejos.',
      nextLabel: 'Visitar el lago',
      scene: {
        image: 'generated_images/biblioteca.png',
        alt: 'Biblioteca acogedora flotando entre nubes al atardecer',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'pages'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en la biblioteca de las nubes',
          image: 'generated_images/kiki-outfits-1.png',
          bgPosition: '100% 0%',
          bgSize: '200% 200%',
          left: 73,
          bottom: 22,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        }
      ],
      clue: {
        pieceId: 'mapbook',
        buttonLabel: 'Consultar el mapa',
        message: 'Las historias doradas van en la estantería y el marcador cuida la página del mapa.'
      },
      boxes: {
        furniture: ['Muebles', 0],
        books: ['Libros', 3],
        reading: ['Lectura', 7],
        warmth: ['Calidez', 11],
        magic: ['Magia', 15]
      },
      alternatives: {
        chester: [62, 62],
        vine: [83, 28]
      },
      pieces: [
        { id: 'rug', label: 'Alfombra', box: 'furniture', crop: [14, 760, 189, 111], bounds: [26, 65, 36, 20] },
        { id: 'shelf', label: 'Estantería', box: 'furniture', crop: [23, 29, 153, 223], bounds: [45, 27, 16, 29] },
        { id: 'chair', label: 'Sillón nube', box: 'furniture', crop: [230, 58, 188, 185], bounds: [20, 49, 21, 22] },
        { id: 'table', label: 'Mesita', box: 'furniture', crop: [466, 73, 148, 160], bounds: [42, 55, 18, 19] },
        { id: 'ladder', label: 'Escalera', box: 'warmth', crop: [683, 41, 137, 209], bounds: [65, 35, 11, 21] },
        { id: 'stack', label: 'Cuentos', box: 'books', crop: [19, 299, 176, 161], bounds: [52, 43, 6.2, 5.5], support: 'shelf' },
        { id: 'encyclopedia', label: 'Enciclopedia', box: 'books', crop: [238, 303, 172, 158], bounds: [52.8, 36.5, 5.4, 5], support: 'shelf' },
        { id: 'mapbook', label: 'Libro de mapas', box: 'books', crop: [443, 310, 195, 141], bounds: [44.5, 57, 9.5, 6.5], support: 'table' },
        { id: 'diary', label: 'Diario', box: 'books', crop: [673, 304, 165, 154], bounds: [15, 65, 6.5, 6] },
        { id: 'lamp', label: 'Lámpara luna', box: 'reading', crop: [45, 512, 131, 172], bounds: [32, 39, 7.2, 10.5] },
        { id: 'pillow', label: 'Almohada', box: 'reading', crop: [245, 519, 153, 158], bounds: [23.5, 54.5, 7.5, 8.5], support: 'chair' },
        { id: 'blanket', label: 'Manta celeste', box: 'reading', crop: [443, 521, 196, 154], bounds: [26.5, 58, 10.5, 7.5], support: 'chair' },
        { id: 'bookmark', label: 'Marcador', box: 'reading', crop: [675, 521, 155, 150], bounds: [49.5, 60, 4, 4], support: 'mapbook' },
        { id: 'teapot', label: 'Tetera', box: 'warmth', crop: [234, 737, 182, 155], bounds: [50.5, 53, 7.2, 6.2], support: 'table' },
        { id: 'chester', label: 'Chester', box: 'warmth', crop: null, image: 'generated_images/chester.png', bounds: [35, 69, 11, 13.5], support: 'rug' },
        { id: 'lantern', label: 'Farolito', box: 'warmth', crop: [712, 720, 88, 176], bounds: [69, 46.5, 5.5, 11], support: 'ladder' },
        { id: 'footstool', label: 'Banquito', box: 'magic', crop: [459, 968, 163, 142], bounds: [28, 64.5, 10, 9], support: 'chair' },
        { id: 'mobile', label: 'Móvil', box: 'magic', crop: [37, 928, 147, 193], bounds: [52, 13, 9.5, 14] },
        { id: 'vine', label: 'Planta colgante', box: 'magic', crop: [256, 928, 140, 205], bounds: [6.5, 29, 11, 17.5] },
        { id: 'cocoa', label: 'Chocolate', box: 'magic', crop: [694, 945, 133, 167], bounds: [45.5, 61, 4.3, 4.8], support: 'table' }
      ]
    }),
    defineLevel({
      id: 'lago',
      name: 'La Casita junto al Lago',
      sheet: 'lago-piezas',
      size: [864, 1152],
      intro: 'El agua está calma y brillante. ¿Alistamos la casita para ver las luciérnagas?',
      ending: '¡Las luciérnagas salieron a saludarnos! ¿Vamos a la panadería antes del amanecer?',
      nextLabel: 'Visitar la panadería',
      scene: {
        image: 'generated_images/lago.png',
        alt: 'Casita acogedora de madera con muelle frente a un lago al atardecer',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'ripples'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki junto al lago',
          image: 'generated_images/kiki-outfits-1.png',
          bgPosition: '0% 100%',
          bgSize: '200% 200%',
          left: 55,
          bottom: 17,
          height: 27,
          aspectRatio: '1 / 1',
          flipX: true
        },
        {
          id: 'chester',
          alt: 'Chester junto al lago',
          image: 'generated_images/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 41,
          bottom: 15,
          height: 14,
          aspectRatio: '1374 / 1145',
          flipX: false
        }
      ],
      clue: null,
      boxes: {
        structure: ['Estructura', 0],
        fireplace: ['Chimenea', 3],
        dock: ['Muelle', 7],
        nature: ['Naturaleza', 11],
        night: ['Noche', 15]
      },
      alternatives: {
        boots: [28, 72],
        lavender: [55, 42]
      },
      pieces: [
        { id: 'rug', label: 'Alfombra', box: 'structure', crop: [230, 72, 188, 122], bounds: [26, 61, 34, 21] },
        { id: 'sofa', label: 'Sofá de mimbre', box: 'structure', crop: [13, 51, 192, 169], bounds: [14, 46, 22, 20] },
        { id: 'table', label: 'Mesa baja', box: 'structure', crop: [444, 67, 192, 143], bounds: [32, 57, 17, 14] },
        { id: 'rocker', label: 'Mecedora', box: 'structure', crop: [676, 32, 158, 192], bounds: [61, 37, 14, 19] },
        { id: 'firewood', label: 'Leña', box: 'fireplace', crop: [24, 259, 169, 184], bounds: [41, 46, 9, 11] },
        { id: 'kettle', label: 'Pava de cobre', box: 'fireplace', crop: [238, 264, 164, 180], bounds: [36.5, 27.5, 6.5, 7.5] },
        { id: 'mugs', label: 'Tazas', box: 'fireplace', crop: [449, 298, 181, 134], bounds: [38, 55, 8, 7], support: 'table' },
        { id: 'candles', label: 'Velas', box: 'fireplace', crop: [694, 277, 118, 157], bounds: [42, 26.5, 4.8, 7.5] },
        { id: 'lanterns', label: 'Faroles', box: 'dock', crop: [27, 483, 164, 194], bounds: [71, 43, 8, 11] },
        { id: 'tacklebox', label: 'Caja de pesca', box: 'dock', crop: [236, 508, 177, 158], bounds: [52, 46, 10, 9] },
        { id: 'boots', label: 'Botas', box: 'dock', crop: [459, 487, 159, 188], bounds: [51, 55, 8, 10] },
        { id: 'cushion', label: 'Cojín bordado', box: 'dock', crop: [671, 502, 169, 164], bounds: [64, 43, 7, 8], support: 'rocker' },
        { id: 'lavender', label: 'Lavanda', box: 'nature', crop: [36, 712, 144, 196], bounds: [9, 43, 8, 13] },
        { id: 'lily', label: 'Nenúfar', box: 'nature', crop: [229, 743, 191, 145], bounds: [81, 61, 10, 9] },
        { id: 'umbrella', label: 'Sombrilla', box: 'nature', crop: [446, 717, 187, 187], bounds: [65, 29, 17, 19] },
        { id: 'basket', label: 'Flores', box: 'nature', crop: [655, 716, 195, 190], bounds: [31, 52, 8, 9], support: 'table' },
        { id: 'garland', label: 'Guirnalda', box: 'night', crop: [10, 974, 196, 124], bounds: [11, 19, 21, 10] },
        { id: 'blanket', label: 'Manta', box: 'night', crop: [233, 970, 189, 143], bounds: [19, 53, 10, 8], support: 'sofa' },
        {
          id: 'binoculars',
          label: 'Binoculares',
          box: 'night',
          crop: [450, 965, 181, 154],
          bounds: [68, 51, 7, 6],
          support: 'rocker',
          missingSupportMessage: 'Necesito apoyar los binoculares cerca de la vista al lago. Primero colocá «Mecedora» de la caja Estructura.'
        },
        { id: 'fireflies', label: 'Luciérnagas', box: 'night', crop: [703, 948, 105, 180], bounds: [76, 46, 4.5, 9] }
      ]
    }),
    defineLevel({
      id: 'panaderia',
      name: 'La Panadería de la Luna',
      sheet: 'panaderia-piezas',
      size: [864, 1152],
      intro: '¡Huele a vainilla y manteca! ¿Preparamos los panes de luna?',
      ending: '¡La primera hornada está lista! Ahora visitemos el invernadero.',
      nextLabel: 'Visitar el invernadero',
      scene: {
        image: 'generated_images/panaderia.png',
        alt: 'Panadería acogedora flotando entre nubes al amanecer',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'steam'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en la panadería de la luna',
          image: 'generated_images/kiki-outfits-1.png',
          bgPosition: '100% 100%',
          bgSize: '200% 200%',
          left: 75,
          bottom: 23,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        },
        {
          id: 'chester',
          alt: 'Chester en la panadería de la luna',
          image: 'generated_images/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 34,
          bottom: 14,
          height: 14,
          aspectRatio: '1374 / 1145',
          flipX: true
        }
      ],
      clue: null,
      boxes: {
        furniture: ['Muebles', 0],
        baking: ['Horno', 3],
        ingredients: ['Ingredientes', 7],
        pastries: ['Dulces', 11],
        decor: ['Decoración', 15]
      },
      alternatives: {
        bread: [16, 62],
        menu: [40, 68]
      },
      pieces: [
        { id: 'oven', label: 'Horno', box: 'furniture', crop: [22, 20, 174, 207], bounds: [63.5, 31, 17, 27] },
        { id: 'shelf', label: 'Estante', box: 'furniture', crop: [694, 21, 124, 202], bounds: [45, 29, 11, 23] },
        { id: 'table', label: 'Mesada', box: 'furniture', crop: [231, 50, 186, 168], bounds: [32, 54, 21, 19] },
        { id: 'case', label: 'Vitrina', box: 'furniture', crop: [454, 29, 174, 194], bounds: [51, 56, 20, 22] },
        { id: 'tray', label: 'Bandeja', box: 'baking', crop: [15, 301, 186, 115], bounds: [38.5, 60.5, 8.8, 5.2], support: 'table' },
        { id: 'peel', label: 'Pala', box: 'baking', crop: [234, 272, 181, 169], bounds: [58.5, 42, 7, 12], support: 'oven' },
        { id: 'rolling', label: 'Rodillo', box: 'baking', crop: [452, 284, 176, 144], bounds: [35, 57, 7, 6], support: 'table' },
        { id: 'bowl', label: 'Masa', box: 'baking', crop: [677, 294, 158, 132], bounds: [41, 52, 7, 7], support: 'table' },
        { id: 'flour', label: 'Harina', box: 'ingredients', crop: [53, 498, 110, 174], bounds: [48.2, 31.2, 3.8, 6], support: 'shelf' },
        { id: 'sugar', label: 'Azúcar', box: 'ingredients', crop: [271, 500, 106, 172], bounds: [51.5, 29.8, 3.6, 5.8], support: 'shelf' },
        { id: 'eggs', label: 'Huevos', box: 'ingredients', crop: [467, 500, 146, 171], bounds: [37.5, 51, 6, 7], support: 'table' },
        { id: 'honey', label: 'Miel', box: 'ingredients', crop: [696, 500, 120, 172], bounds: [60.2, 32.5, 4.4, 6.5] },
        { id: 'croissant', label: 'Medialunas', box: 'pastries', crop: [18, 750, 180, 130], bounds: [54, 60, 7.5, 5.8], support: 'case' },
        { id: 'brioche', label: 'Pan trenzado', box: 'pastries', crop: [243, 751, 163, 134], bounds: [60.5, 58, 7, 5.8], support: 'case' },
        { id: 'cake', label: 'Tarta', box: 'pastries', crop: [453, 736, 173, 156], bounds: [53.5, 65, 7.2, 6.8], support: 'case' },
        { id: 'cookies', label: 'Galletas', box: 'pastries', crop: [669, 757, 174, 118], bounds: [60.5, 63.5, 6.8, 5], support: 'case' },
        { id: 'apron', label: 'Delantal', box: 'decor', crop: [37, 944, 143, 189], bounds: [17, 40, 7, 13] },
        { id: 'menu', label: 'Pizarra', box: 'decor', crop: [253, 953, 142, 177], bounds: [22, 61, 10, 14] },
        { id: 'sign', label: 'Cartel', box: 'decor', crop: [463, 957, 154, 163], bounds: [8, 30, 8, 9] },
        { id: 'bread', label: 'Canasta', box: 'decor', crop: [678, 949, 162, 180], bounds: [28, 43.5, 8, 9.5] }
      ]
    }),
    defineLevel({
      id: 'invernadero',
      name: 'El Invernadero de Cristal',
      sheet: 'invernadero-piezas',
      size: [864, 1152],
      intro: 'Hay un brote dormido en el centro. ¿Lo cuidamos hasta que florezca?',
      ending: '¡Floreció bajo la luna! ¿Pintamos el cielo en el estudio?',
      nextLabel: 'Visitar el estudio',
      scene: {
        image: 'generated_images/invernadero.png',
        alt: 'Invernadero de cristal con enredaderas y baldosas cálidas bajo la luna',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'petals'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en el invernadero de cristal',
          image: 'generated_images/kiki-outfits-2.png',
          bgPosition: '0% 0%',
          bgSize: '200% 200%',
          left: 74,
          bottom: 21,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        },
        {
          id: 'chester',
          alt: 'Chester en el invernadero de cristal',
          image: 'generated_images/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 43,
          bottom: 15,
          height: 14,
          aspectRatio: '1374 / 1145',
          flipX: true
        }
      ],
      clue: null,
      boxes: {
        benches: ['Bancos', 0],
        soil: ['Tierras', 3],
        plants: ['Plantas', 7],
        water: ['Agua y luz', 11],
        charm: ['Encanto', 15]
      },
      alternatives: {
        stool: [37, 67],
        chimes: [62, 16]
      },
      pieces: [
        { id: 'bench_l', label: 'Banco izq.', box: 'benches', crop: [17, 25, 183, 193], bounds: [17, 42, 22, 23] },
        { id: 'bench_r', label: 'Banco der.', box: 'benches', crop: [229, 34, 187, 180], bounds: [59, 41, 22, 22] },
        { id: 'pedestal', label: 'Pedestal', box: 'benches', crop: [473, 36, 134, 173], bounds: [43, 52, 13, 18] },
        { id: 'cart', label: 'Carrito', box: 'benches', crop: [672, 21, 167, 201], bounds: [26, 61, 14, 17] },
        { id: 'pot', label: 'Maceta', box: 'soil', crop: [31, 266, 153, 168], bounds: [44.5, 45, 10, 12], support: 'pedestal' },
        { id: 'sack', label: 'Compost', box: 'soil', crop: [251, 257, 147, 180], bounds: [25.5, 61, 7.8, 9.5], support: 'cart' },
        { id: 'trowel', label: 'Pala', box: 'soil', crop: [465, 265, 150, 167], bounds: [22, 46, 5.5, 6.5], support: 'bench_l' },
        { id: 'seedlings', label: 'Germinador', box: 'soil', crop: [663, 286, 186, 131], bounds: [27, 43, 9, 6.8], support: 'bench_l' },
        { id: 'sprout', label: 'Brote lunar', box: 'plants', crop: [42, 470, 133, 209], bounds: [45, 34, 9, 15.5], support: 'pot' },
        { id: 'succulents', label: 'Suculentas', box: 'plants', crop: [233, 520, 178, 133], bounds: [19.5, 49, 8.5, 6.5], support: 'bench_l' },
        { id: 'fern', label: 'Helecho', box: 'plants', crop: [441, 481, 195, 195], bounds: [61, 37, 11, 11], support: 'bench_r' },
        { id: 'orchid', label: 'Orquídea', box: 'plants', crop: [675, 481, 160, 196], bounds: [69, 41, 9.5, 12], support: 'bench_r' },
        { id: 'watering', label: 'Regadera', box: 'water', crop: [16, 722, 183, 172], bounds: [30.5, 59, 7.2, 7.2], support: 'cart' },
        { id: 'mister', label: 'Pulverizador', box: 'water', crop: [269, 713, 106, 188], bounds: [30.5, 45.5, 4.4, 7.8], support: 'bench_l' },
        { id: 'lantern', label: 'Lámpara solar', box: 'water', crop: [488, 707, 104, 201], bounds: [46.5, 15, 6.5, 13] },
        { id: 'thermo', label: 'Termómetro', box: 'water', crop: [716, 712, 80, 195], bounds: [62.6, 26.5, 3.6, 9.5] },
        { id: 'labels', label: 'Etiquetas', box: 'charm', crop: [42, 949, 138, 179], bounds: [26, 40, 5.5, 7], support: 'seedlings' },
        { id: 'chimes', label: 'Campanillas', box: 'charm', crop: [285, 933, 77, 202], bounds: [34, 16, 5, 14] },
        { id: 'stool', label: 'Banquito', box: 'charm', crop: [457, 953, 167, 177], bounds: [56, 62, 10, 11] },
        { id: 'butterfly', label: 'Mariposa', box: 'charm', crop: [685, 964, 151, 154], bounds: [65.5, 46, 5, 5.5], support: 'bench_r' }
      ]
    }),
    defineLevel({
      id: 'estudio',
      name: 'El Estudio de Pintura',
      sheet: 'estudio-piezas',
      size: [864, 1152],
      intro: 'Hoy quiero pintar el cielo que vimos desde el ático. ¿Preparamos los colores?',
      ending: '¡Ya se parece a nuestro cielo! Vamos a la sala de música.',
      nextLabel: 'Visitar la sala de música',
      scene: {
        image: 'generated_images/estudio.png',
        alt: 'Estudio luminoso de pintura con claraboya inclinada y perchero de madera',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'brushes'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en el estudio de pintura',
          image: 'generated_images/kiki-outfits-2.png',
          bgPosition: '100% 0%',
          bgSize: '200% 200%',
          left: 73,
          bottom: 22,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        },
        {
          id: 'chester',
          alt: 'Chester en el estudio de pintura',
          image: 'generated_images/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 62,
          bottom: 16,
          height: 14,
          aspectRatio: '1374 / 1145',
          flipX: false
        }
      ],
      clue: null,
      boxes: {
        furniture: ['Muebles', 0],
        canvases: ['Lienzos', 3],
        paints: ['Pinturas', 7],
        workshop: ['Taller', 11],
        inspiration: ['Inspiración', 15]
      },
      alternatives: {
        stepstool: [66, 61],
        star: [31, 20]
      },
      pieces: [
        { id: 'rug', label: 'Alfombra', box: 'furniture', crop: [662, 289, 187, 121], bounds: [26, 62, 35, 21] },
        { id: 'easel', label: 'Caballete', box: 'furniture', crop: [54, 18, 116, 207], bounds: [36, 41, 13, 25] },
        { id: 'table', label: 'Mesa', box: 'furniture', crop: [230, 50, 187, 168], bounds: [50, 52, 21, 19] },
        { id: 'stool', label: 'Taburete', box: 'furniture', crop: [483, 35, 114, 181], bounds: [35, 63, 9, 14] },
        { id: 'rack', label: 'Estante', box: 'furniture', crop: [697, 21, 118, 202], bounds: [47, 29, 12, 24] },
        { id: 'canvas', label: 'Lienzo', box: 'canvases', crop: [22, 259, 171, 184], bounds: [35.5, 43, 13, 13.5], support: 'easel' },
        { id: 'flowerart', label: 'Cuadro floral', box: 'canvases', crop: [254, 258, 140, 184], bounds: [21, 45, 7.2, 9] },
        { id: 'sketchbook', label: 'Cuaderno', box: 'canvases', crop: [442, 282, 199, 140], bounds: [56, 50.8, 8.2, 5.8], support: 'table' },
        { id: 'palette', label: 'Paleta', box: 'paints', crop: [22, 511, 172, 136], bounds: [52.5, 54.5, 6.8, 5.4], support: 'table' },
        { id: 'brushes', label: 'Pinceles', box: 'paints', crop: [279, 483, 93, 191], bounds: [60.5, 45.5, 4.2, 8.5], support: 'table' },
        { id: 'watercolor', label: 'Acuarelas', box: 'paints', crop: [447, 490, 186, 178], bounds: [57.5, 55.5, 6.8, 6.4], support: 'table' },
        { id: 'tubes', label: 'Tubos', box: 'paints', crop: [668, 507, 180, 146], bounds: [54, 58, 5.8, 4.8], support: 'table' },
        { id: 'apron', label: 'Delantal', box: 'workshop', crop: [37, 711, 144, 195], bounds: [61, 32, 7.5, 11.5] },
        { id: 'lamp', label: 'Lámpara', box: 'workshop', crop: [253, 711, 142, 194], bounds: [63, 45.5, 6.8, 9.5], support: 'table' },
        { id: 'pigments', label: 'Pigmentos', box: 'workshop', crop: [463, 752, 154, 142], bounds: [51.5, 35, 5.8, 5.4], support: 'rack' },
        { id: 'rag', label: 'Trapo', box: 'workshop', crop: [667, 745, 175, 130], bounds: [56.5, 63, 6, 4.8], support: 'table' },
        { id: 'vase', label: 'Flores secas', box: 'inspiration', crop: [39, 941, 134, 191], bounds: [76, 39, 6.2, 9.8] },
        { id: 'postcards', label: 'Postales', box: 'inspiration', crop: [229, 987, 192, 103], bounds: [57, 21, 15, 8.2] },
        { id: 'stepstool', label: 'Escabel', box: 'inspiration', crop: [462, 955, 156, 169], bounds: [21, 58, 10, 11] },
        { id: 'star', label: 'Estrella', box: 'inspiration', crop: [673, 955, 165, 162], bounds: [49, 17, 5.8, 5.8] }
      ]
    }),
    defineLevel({
      id: 'musica',
      name: 'La Sala de Música',
      sheet: 'musica-piezas',
      size: [864, 1152],
      intro: '¡Mis amigas vienen a escuchar una melodía! ¿Acomodamos los instrumentos?',
      ending: '¡Que comience la música! ¿Preparamos la capa de estrellas en costura?',
      nextLabel: 'Visitar el taller de costura',
      scene: {
        image: 'generated_images/musica.png',
        alt: 'Sala de música acogedora con ventanal en arco y nicho de madera',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'notes'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en la sala de música',
          image: 'generated_images/kiki-outfits-2.png',
          bgPosition: '0% 100%',
          bgSize: '200% 200%',
          left: 75,
          bottom: 21,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        },
        {
          id: 'chester',
          alt: 'Chester en la sala de música',
          image: 'generated_images/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 63,
          bottom: 17,
          height: 14,
          aspectRatio: '1374 / 1145',
          flipX: false
        }
      ],
      clue: {
        pieceId: 'sheetbook',
        buttonLabel: 'Ver partituras',
        message: 'La música cobra vida con el violín, el atril y el micrófono juntos sobre la tarima.'
      },
      boxes: {
        stage: ['Escenario', 0],
        instruments: ['Instrumentos', 3],
        sheets: ['Partituras', 7],
        seating: ['Asientos', 11],
        atmosphere: ['Ambiente', 15]
      },
      alternatives: {
        ukulele: [17, 63],
        poufs: [22, 66]
      },
      pieces: [
        { id: 'rug', label: 'Alfombra', box: 'stage', crop: [663, 68, 185, 117], bounds: [26, 62, 35, 20] },
        { id: 'stage', label: 'Tarima', box: 'stage', crop: [445, 64, 188, 122], bounds: [42, 46, 22, 14] },
        { id: 'piano', label: 'Piano', box: 'stage', crop: [24, 22, 169, 203], bounds: [19, 46, 17, 22] },
        { id: 'bench', label: 'Banqueta', box: 'stage', crop: [248, 55, 153, 149], bounds: [27, 55, 11, 11] },
        { id: 'stand', label: 'Atril', box: 'instruments', crop: [52, 256, 112, 198], bounds: [49, 39, 8, 14], support: 'stage' },
        { id: 'violin', label: 'Violín', box: 'instruments', crop: [264, 254, 119, 202], bounds: [56, 38, 8, 14], support: 'stage' },
        { id: 'ukulele', label: 'Ukelele', box: 'instruments', crop: [456, 261, 171, 188], bounds: [18.5, 60.5, 8.8, 9.8] },
        { id: 'musicbox', label: 'Caja musical', box: 'instruments', crop: [678, 287, 155, 147], bounds: [21, 46.8, 5.4, 5.2], support: 'piano' },
        { id: 'sheetbook', label: 'Partituras', box: 'sheets', crop: [16, 520, 185, 135], bounds: [49, 40.6, 7.2, 5.2], support: 'stand' },
        { id: 'metronome', label: 'Metrónomo', box: 'sheets', crop: [263, 497, 123, 174], bounds: [26.5, 43.2, 4.6, 6.4], support: 'piano' },
        { id: 'case', label: 'Estuche', box: 'sheets', crop: [449, 522, 182, 128], bounds: [11, 58, 12, 8.5] },
        { id: 'scrolls', label: 'Rollos', box: 'sheets', crop: [670, 526, 174, 122], bounds: [31, 45.2, 5.8, 4.2], support: 'piano' },
        { id: 'sofa', label: 'Sofá', box: 'seating', crop: [18, 728, 182, 169], bounds: [54, 55, 19, 17] },
        { id: 'poufs', label: 'Pufs', box: 'seating', crop: [238, 749, 174, 129], bounds: [34, 66, 12, 9], support: 'rug' },
        { id: 'pillow', label: 'Cojín', box: 'seating', crop: [457, 738, 167, 148], bounds: [59.5, 58.5, 6.8, 6.2], support: 'sofa' },
        { id: 'sidetable', label: 'Mesita', box: 'seating', crop: [685, 734, 141, 159], bounds: [45, 63, 9.5, 10.5] },
        { id: 'floorlamp', label: 'Lámpara', box: 'atmosphere', crop: [64, 942, 88, 194], bounds: [69, 41.5, 7, 16] },
        { id: 'wallart', label: 'Cuadro', box: 'atmosphere', crop: [264, 948, 121, 181], bounds: [53.5, 22, 7.8, 12] },
        { id: 'teacup', label: 'Taza de té', box: 'atmosphere', crop: [473, 982, 136, 117], bounds: [47.5, 61, 4.2, 3.8], support: 'sidetable' },
        { id: 'mic', label: 'Micrófono', box: 'atmosphere', crop: [716, 958, 79, 163], bounds: [45.5, 43, 4.2, 8.8], support: 'stage' }
      ]
    }),
    defineLevel({
      id: 'costura',
      name: 'El Taller de Costura',
      sheet: 'costura-piezas',
      size: [864, 1152],
      intro: 'Quiero coser una capa de estrellas para el festival. ¿Ordenamos la mesa?',
      ending: '¡Quedó mágica para la noche del festival! Subamos al expreso nocturno.',
      nextLabel: 'Subir al expreso nocturno',
      scene: {
        image: 'generated_images/costura.png',
        alt: 'Taller de costura acogedor con tablero de madera y ventanal luminoso',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'ribbons'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki en el taller de costura',
          image: 'generated_images/kiki-outfits-2.png',
          bgPosition: '100% 100%',
          bgSize: '200% 200%',
          left: 72,
          bottom: 21,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        },
        {
          id: 'chester',
          alt: 'Chester en el taller de costura',
          image: 'generated_images/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 51,
          bottom: 16,
          height: 14,
          aspectRatio: '1374 / 1145',
          flipX: false
        }
      ],
      clue: null,
      boxes: {
        furniture: ['Muebles', 0],
        fabrics: ['Tela', 3],
        threads: ['Hilos', 7],
        tools: ['Herramientas', 11],
        details: ['Detalles', 15]
      },
      alternatives: {
        yarn: [58, 60],
        chair: [39, 63]
      },
      pieces: [
        { id: 'table', label: 'Mesa', box: 'furniture', crop: [15, 39, 186, 168], bounds: [28, 52, 24, 21] },
        { id: 'mannequin', label: 'Maniquí', box: 'furniture', crop: [291, 13, 67, 205], bounds: [19, 39, 9.5, 24] },
        { id: 'machine', label: 'Máquina', box: 'furniture', crop: [458, 29, 165, 180], bounds: [32, 43, 12, 13], support: 'table' },
        { id: 'chair', label: 'Silla', box: 'furniture', crop: [692, 17, 128, 201], bounds: [47.5, 53, 12, 18] },
        { id: 'bolts', label: 'Telas', box: 'fabrics', crop: [25, 266, 168, 164], bounds: [56, 46, 12, 11] },
        { id: 'cape', label: 'Capa', box: 'fabrics', crop: [234, 263, 180, 169], bounds: [16.5, 41, 14, 14], support: 'mannequin' },
        { id: 'patterns', label: 'Moldes', box: 'fabrics', crop: [452, 266, 178, 164], bounds: [38, 53, 8, 7], support: 'table' },
        { id: 'pincushion', label: 'Alfiletero', box: 'fabrics', crop: [671, 270, 162, 153], bounds: [43, 50.5, 4.6, 4.4], support: 'table' },
        { id: 'rack', label: 'Soporte', box: 'threads', crop: [40, 485, 139, 190], bounds: [64.5, 31, 10, 13.5] },
        { id: 'thread_pk', label: 'Hilo rosa', box: 'threads', crop: [267, 494, 114, 165], bounds: [65.5, 33.5, 3.6, 5.2], support: 'rack' },
        { id: 'thread_gd', label: 'Hilo dorado', box: 'threads', crop: [483, 494, 114, 165], bounds: [68.5, 35.2, 3.6, 5.2], support: 'rack' },
        { id: 'thread_bl', label: 'Hilo azul', box: 'threads', crop: [698, 494, 114, 165], bounds: [71.5, 37, 3.6, 5.2], support: 'rack' },
        { id: 'shears', label: 'Tijeras', box: 'tools', crop: [24, 717, 168, 183], bounds: [33, 56, 6, 6.2], support: 'table' },
        { id: 'tape', label: 'Cinta métrica', box: 'tools', crop: [249, 734, 152, 155], bounds: [40, 56.5, 5.8, 5.6], support: 'table' },
        { id: 'buttons', label: 'Botones', box: 'tools', crop: [458, 714, 165, 185], bounds: [33, 62.5, 7, 7.5], support: 'table' },
        { id: 'chalk', label: 'Tizas', box: 'tools', crop: [675, 736, 161, 140], bounds: [41, 61, 5.5, 4.8], support: 'table' },
        { id: 'bow', label: 'Lazo', box: 'details', crop: [34, 954, 153, 168], bounds: [21.5, 42.5, 4.6, 5], support: 'cape' },
        { id: 'star', label: 'Estrella', box: 'details', crop: [246, 960, 156, 154], bounds: [21.5, 47.5, 4.5, 4.5], support: 'cape' },
        { id: 'yarn', label: 'Lanas', box: 'details', crop: [454, 964, 171, 153], bounds: [16, 62, 12, 10.5] },
        { id: 'mirror', label: 'Espejo', box: 'details', crop: [696, 936, 118, 202], bounds: [67, 45, 11, 19] }
      ]
    }),
    defineLevel({
      id: 'tren',
      name: 'El Vagón del Expreso Nocturno',
      sheet: 'tren-piezas',
      size: [864, 1152],
      intro: '¡Última parada antes del observatorio! ¿Acomodamos nuestro camarote?',
      ending: '¡Qué viaje tan mágico bajo las estrellas! El observatorio ya está a la vista.',
      nextLabel: 'Visitar el observatorio',
      scene: {
        image: 'generated_images/tren.png',
        alt: 'Camarote vintage de tren nocturno con ventanal estrellado y rejilla de latón',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'lanterns'
      },
      companions: [
        {
          id: 'kiki',
          alt: 'Kiki viajera en el expreso nocturno',
          image: 'generated_images/kiki-outfits-3.png',
          bgPosition: '0% 0%',
          bgSize: '200% 200%',
          left: 74,
          bottom: 20,
          height: 28,
          aspectRatio: '1 / 1',
          flipX: true
        },
        {
          id: 'chester',
          alt: 'Chester en el expreso nocturno',
          image: 'generated_images/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 65,
          bottom: 15,
          height: 14,
          aspectRatio: '1374 / 1145',
          flipX: false
        }
      ],
      clue: null,
      boxes: {
        cabin: ['Cabina', 0],
        luggage: ['Equipaje', 3],
        rest: ['Descanso', 7],
        travel: ['Viaje', 11],
        details: ['Detalles', 15]
      },
      alternatives: {
        backpack: [62.5, 55.5, 'chair'],
        suitcase: [24, 65]
      },
      pieces: [
        { id: 'runner', label: 'Alfombra', box: 'details', crop: [657, 961, 196, 143], bounds: [52, 77, 32, 17] },
        { id: 'bunk_low', label: 'Cama', box: 'cabin', crop: [17, 70, 183, 160], bounds: [40, 52, 21.5, 19.5] },
        { id: 'table', label: 'Mesita', box: 'cabin', crop: [463, 71, 155, 161], bounds: [44.5, 82, 15, 15.5] },
        { id: 'chair', label: 'Sillón', box: 'cabin', crop: [676, 54, 160, 183], bounds: [61, 52.5, 16.5, 20.5] },
        { id: 'suitcase', label: 'Valija', box: 'luggage', crop: [30, 298, 157, 152], bounds: [49, 63.5, 11, 10.5] },
        { id: 'trunk', label: 'Baúl', box: 'luggage', crop: [240, 294, 170, 158], bounds: [7, 66, 12, 11.5] },
        { id: 'backpack', label: 'Mochila', box: 'luggage', crop: [464, 289, 152, 168], bounds: [62.5, 55.5, 8.5, 9.5], support: 'chair' },
        { id: 'hatbox', label: 'Sombrerera', box: 'luggage', crop: [683, 299, 146, 144], bounds: [60.5, 81.5, 9, 8.8] },
        { id: 'pillow', label: 'Almohada', box: 'rest', crop: [20, 517, 179, 150], bounds: [45, 54.5, 7.5, 6], support: 'bunk_low' },
        { id: 'blanket', label: 'Manta', box: 'rest', crop: [235, 520, 188, 153], bounds: [44.5, 57, 10, 7.5], support: 'bunk_low' },
        { id: 'cloud', label: 'Cojín nube', box: 'rest', crop: [451, 529, 179, 123], bounds: [70.5, 24.5, 8.5, 5.5] },
        { id: 'star', label: 'Estrella', box: 'rest', crop: [680, 516, 152, 149], bounds: [65, 24.5, 6, 5.8] },
        { id: 'ticket', label: 'Boleto', box: 'travel', crop: [21, 739, 177, 139], bounds: [8, 66, 5.5, 4.2], support: 'trunk' },
        { id: 'map', label: 'Mapa estelar', box: 'travel', crop: [232, 734, 185, 150], bounds: [47.5, 82.5, 7.5, 6], support: 'table' },
        { id: 'compass', label: 'Brújula', box: 'travel', crop: [463, 722, 155, 172], bounds: [51.5, 82, 4.8, 5.2], support: 'table' },
        { id: 'thermos', label: 'Termo', box: 'travel', crop: [714, 721, 90, 176], bounds: [66, 65.5, 4.2, 8] },
        { id: 'walllamp', label: 'Lamparita', box: 'details', crop: [44, 961, 130, 147], bounds: [48, 33.5, 7.2, 8.8] },
        { id: 'mug', label: 'Chocolate', box: 'details', crop: [267, 946, 127, 162], bounds: [13.8, 63.5, 4.5, 5.5], support: 'trunk' },
        { id: 'mask', label: 'Antifaz', box: 'details', crop: [454, 975, 173, 117], bounds: [46, 83, 5.5, 3.8], support: 'table' }
      ]
    }),
    defineLevel({
      id: 'observatorio',
      name: 'El Observatorio de las Estrellas',
      sheet: 'observatorio-assets',
      size: [1536, 1024],
      intro: '¡Llegamos al observatorio! Abrí Muebles para preparar la habitación.',
      ending: '¡El observatorio está listo para mirar las estrellas!',
      nextLabel: 'Volver al inicio',
      scene: {
        image: 'KikisRoom_Observatory_Assets/background/observatory_empty.png',
        thumbImage: 'KikisRoom_Observatory_Assets/reference/original_observatory.png',
        alt: 'Observatorio abovedado de madera con ventanales al cielo nocturno y espacio vacío para decorar',
        bgPosition: 'center center',
        bgSize: 'cover',
        thumbPosition: 'center center',
        thumbSize: 'cover',
        aspectRatio: '3 / 2',
        celebration: 'constellation'
      },
      companions: [
        {
          id: 'chester',
          alt: 'Chester acompaña a Kiki en el observatorio',
          image: 'KikisRoom_Observatory_Assets/sprites/characters/chester.png',
          bgPosition: 'center center',
          bgSize: 'contain',
          left: 53.5,
          bottom: 16,
          height: 24,
          aspectRatio: '0.96 / 1'
        },
        {
          id: 'kiki',
          alt: 'Kiki mira las estrellas con su catalejo',
          image: 'KikisRoom_Observatory_Assets/sprites/characters/kiki_with_spyglass.png',
          bgPosition: 'center center',
          bgSize: '100% 100%',
          left: 66,
          bottom: 14.5,
          height: 50.5,
          aspectRatio: '0.59 / 1',
          zIndex: 5
        }
      ],
      clue: null,
      boxes: {
        furniture: ['Muebles', 0],
        observing: ['Observación', 4],
        desk: ['Escritorio', 7],
        shelves: ['Librero', 11],
        magic: ['Magia', 15],
        rest: ['Descanso', 19],
        decor: ['Decoración', 23]
      },
      alternatives: {},
      pieces: [
        { id: 'desk', label: 'Escritorio', box: 'furniture', image: 'KikisRoom_Observatory_Assets/sprites/furniture/writing_desk.png', bounds: [20.4, 56, 41.2, 24], fit: 'fill' },
        { id: 'bookcase', label: 'Librero', box: 'furniture', image: 'KikisRoom_Observatory_Assets/sprites/furniture/bookcase.png', bounds: [0, 10, 17, 72], fit: 'fill' },
        { id: 'telescope', label: 'Telescopio', box: 'furniture', image: 'KikisRoom_Observatory_Assets/sprites/furniture/telescope.png', bounds: [81.2, 32, 16, 58], fit: 'fill' },
        { id: 'bench', label: 'Banquito', box: 'furniture', image: 'KikisRoom_Observatory_Assets/sprites/furniture/upholstered_bench.png', bounds: [29.2, 68, 22.7, 16] },

        { id: 'atlas', label: 'Atlas estelar', box: 'observing', image: 'KikisRoom_Observatory_Assets/sprites/desk/open_star_atlas.png', bounds: [34.5, 53.4, 14, 5.7], support: 'desk', fit: 'fill' },
        { id: 'armillary', label: 'Esfera armilar', box: 'observing', image: 'KikisRoom_Observatory_Assets/sprites/desk/armillary_sphere.png', bounds: [53.4, 41.5, 8.4, 18], support: 'desk' },
        { id: 'compass', label: 'Brújula', box: 'observing', image: 'KikisRoom_Observatory_Assets/sprites/desk/compass.png', bounds: [48.6, 55.5, 3.4, 3.8], support: 'desk' },

        { id: 'moon_lamp', label: 'Lámpara lunar', box: 'desk', image: 'KikisRoom_Observatory_Assets/sprites/desk/moon_lamp.png', bounds: [22.2, 45.2, 6.3, 13], support: 'desk' },
        { id: 'hot_chocolate', label: 'Chocolate caliente', box: 'desk', image: 'KikisRoom_Observatory_Assets/sprites/desk/hot_chocolate.png', bounds: [30, 50.5, 4.8, 8.3], support: 'desk', fit: 'fill' },
        { id: 'cookies', label: 'Galletas de estrella', box: 'desk', image: 'KikisRoom_Observatory_Assets/sprites/desk/star_cookies.png', bounds: [28.2, 55.7, 5.3, 3.6], support: 'desk', fit: 'fill' },
        { id: 'diary', label: 'Diario celeste', box: 'desk', image: 'KikisRoom_Observatory_Assets/sprites/desk/diary.png', bounds: [52.1, 53.5, 3.8, 5.4], support: 'desk' },

        { id: 'upright_books', label: 'Libros', box: 'shelves', image: 'KikisRoom_Observatory_Assets/sprites/shelf/upright_books.png', bounds: [2.6, 33.4, 8, 7.2], support: 'bookcase', fit: 'fill' },
        { id: 'stacked_books', label: 'Libros apilados', box: 'shelves', image: 'KikisRoom_Observatory_Assets/sprites/shelf/stacked_books.png', bounds: [6, 33.4, 9.5, 5], support: 'bookcase', fit: 'fill' },
        { id: 'single_book', label: 'Libro de constelaciones', box: 'shelves', image: 'KikisRoom_Observatory_Assets/sprites/shelf/single_book.png', bounds: [4.2, 56, 3.2, 7.5], support: 'bookcase', fit: 'fill' },
        { id: 'storage_box', label: 'Caja de recuerdos', box: 'shelves', image: 'KikisRoom_Observatory_Assets/sprites/shelf/storage_box.png', bounds: [11.8, 79, 4.6, 5.5], support: 'bookcase', fit: 'fill' },

        { id: 'star_lamp', label: 'Lámpara de estrella', box: 'magic', image: 'KikisRoom_Observatory_Assets/sprites/shelf/star_lamp.png', bounds: [7, 19.6, 6, 11], support: 'bookcase', fit: 'fill' },
        { id: 'crystal_cloche', label: 'Cristal bajo cúpula', box: 'magic', image: 'KikisRoom_Observatory_Assets/sprites/shelf/crystal_cloche.png', bounds: [9.4, 42, 6, 14], support: 'bookcase', fit: 'fill' },
        { id: 'celestial_globe', label: 'Globo celeste', box: 'magic', image: 'KikisRoom_Observatory_Assets/sprites/shelf/celestial_globe.png', bounds: [6.5, 53.5, 7, 15.5], support: 'bookcase', fit: 'fill' },
        { id: 'trailing_plant', label: 'Planta colgante', box: 'magic', image: 'KikisRoom_Observatory_Assets/sprites/shelf/trailing_plant.png', bounds: [0.2, 13, 8.8, 35], support: 'bookcase', fit: 'fill' },

        { id: 'blanket', label: 'Manta tejida', box: 'rest', image: 'KikisRoom_Observatory_Assets/sprites/decor/knitted_blanket.png', bounds: [37, 67, 13, 15], support: 'bench', fit: 'fill' },
        { id: 'moon_pillow', label: 'Almohadón de luna', box: 'rest', image: 'KikisRoom_Observatory_Assets/sprites/decor/moon_pillow.png', bounds: [31.6, 61.8, 6, 9.8], support: 'bench', fit: 'fill' },
        { id: 'moon_rug', label: 'Alfombra de fases lunares', box: 'rest', image: 'KikisRoom_Observatory_Assets/sprites/decor/moon_phase_rug.png', bounds: [18.4, 79.2, 43, 20], fit: 'fill' },
        { id: 'comet_plush', label: 'Peluche cometa', box: 'rest', image: 'KikisRoom_Observatory_Assets/sprites/decor/comet_plush.png', bounds: [84.5, 78, 14, 9], fit: 'fill' },

        { id: 'planetary_mobile', label: 'Móvil planetario', box: 'decor', image: 'KikisRoom_Observatory_Assets/sprites/decor/planetary_mobile.png', bounds: [35, 2.3, 23, 20], fit: 'fill' },
        { id: 'star_garland', label: 'Guirnalda de estrellas', box: 'decor', image: 'KikisRoom_Observatory_Assets/sprites/decor/star_garland.png', bounds: [0, 8.5, 100, 10], fit: 'repeat-x' },
        { id: 'hanging_star', label: 'Estrella colgante', box: 'decor', image: 'KikisRoom_Observatory_Assets/sprites/decor/hanging_star.png', bounds: [3, 1.5, 5, 7] },
        { id: 'night_plant', label: 'Planta de noche', box: 'decor', image: 'KikisRoom_Observatory_Assets/sprites/decor/night_blooming_plant.png', bounds: [88.5, 55.2, 10.8, 34], fit: 'fill' }
      ]
    })
  ];

  function getLevel(indexOrId) {
    if (typeof indexOrId === 'number' && Number.isInteger(indexOrId)) {
      return levels[indexOrId] ?? null;
    }
    if (typeof indexOrId === 'string') {
      const trimmed = indexOrId.trim();
      const byId = levels.find(level => level.id === trimmed);
      if (byId) return byId;
      if (/^\d+$/.test(trimmed)) {
        return levels[Number(trimmed)] ?? null;
      }
    }
    return null;
  }

  function validateAll(targetLevels = levels) {
    const errors = [];
    if (!Array.isArray(targetLevels) || targetLevels.length === 0) {
      return { valid: false, errors: ['Debe existir al menos un nivel registrado.'] };
    }

    const levelIds = new Set();
    for (const level of targetLevels) {
      if (isNonEmptyString(level?.id)) {
        if (levelIds.has(level.id)) {
          errors.push(`ID de nivel duplicado: "${level.id}".`);
        } else {
          levelIds.add(level.id);
        }
      }
      const result = validateLevel(level);
      if (!result.valid) {
        errors.push(...result.errors);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  return {
    levels,
    defineLevel,
    getLevel,
    validateLevel,
    validateAll
  };
})();

if (typeof window !== 'undefined') {
  window.KikiLevels = KikiLevels;
} else if (typeof globalThis !== 'undefined') {
  globalThis.window = globalThis;
  window.KikiLevels = KikiLevels;
}

const levels = window.KikiLevels.levels;
