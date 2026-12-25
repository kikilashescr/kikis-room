const message = document.querySelector('#status');
const room = document.querySelector('.room');
const tray = document.querySelector('.items');
const inventory = document.querySelector('.tray');
const boxesContainer = inventory?.querySelector('.boxes') || null;
const hint = document.querySelector('#hint');
const roomTitle = document.querySelector('#room-title') || document.querySelector('#game h1');
const roomProgress = document.querySelector('#room-progress');
const bookClue = document.querySelector('#book-clue');
const solveLevel = document.querySelector('#solve-level');

const completionOverlay = document.querySelector('#completion-overlay');
const completionTitle = document.querySelector('#completion-title');
const completionMessage = document.querySelector('#completion-message');
const completionStats = document.querySelector('#completion-stats');
const advance = document.querySelector('#advance');
const viewRoom = document.querySelector('#view-room');
const again = document.querySelector('#again');

const completedBar = document.querySelector('#completed-bar');
const reopenCompletion = document.querySelector('#reopen-completion');
const advanceBar = document.querySelector('#advance-bar');
const againBar = document.querySelector('#again-bar');

const homeScreen = document.querySelector('#home');
const gameScreen = document.querySelector('#game');
const roomsList = document.querySelector('#rooms-list');
const still = document.querySelector('#still');
const resetProgress = document.querySelector('#reset-progress');
const secretPractice = document.querySelector('#secret-practice');
const kikiSecret = document.querySelector('.hero');
const unlockAll = document.querySelector('#unlock-all');
const showAllHints = document.querySelector('#show-all-hints');
const hideSecret = document.querySelector('#hide-secret');
const showSolveButton = document.querySelector('#show-solve-button');

// Globals read by practice.js (`message`, `selected`, `drag`, `render`) remain top-level.
let level, index, boxes = [], selected = null, drag = null, openBox = null;
let completionDismissed = false;
let suppressRoomClickUntil = 0;
let kikiPresses = 0;

const items = [];
const targets = [];
const pieceById = new Map();
const boxById = new Map();
const itemInvalidTimers = new WeakMap();
const activeTimers = new Set();
const memory = new Map();

function read(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  memory.set(key, value);
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function removeKey(key) {
  memory.delete(key);
  try { localStorage.removeItem(key); } catch {}
}

function scheduleTimer(callback, delay) {
  const id = setTimeout(() => {
    activeTimers.delete(id);
    callback();
  }, delay);
  activeTimers.add(id);
  return id;
}

function clearActiveTimers() {
  for (const id of activeTimers) clearTimeout(id);
  activeTimers.clear();
}

function normalizeLevel(raw, i, totalLevels) {
  if (raw && Array.isArray(raw.pieceList) && Array.isArray(raw.boxList) && raw.scene) {
    return {
      ...raw,
      alternatives: raw.alternatives || {},
      companions: Array.isArray(raw.companions) ? raw.companions : [],
      clue: raw.clue || null,
      boxTotals: raw.boxTotals || Object.fromEntries(raw.boxList.map(box => [box.id, box.total])),
      nextLabel: raw.nextLabel || (i < totalLevels - 1 ? 'Siguiente habitación' : 'Volver al inicio')
    };
  }

  const pieceList = (raw.pieces || []).map(entry => {
    if (Array.isArray(entry)) {
      const [id, label, box, crop, bounds, support = null] = entry;
      return {
        id,
        label,
        box,
        crop,
        image: null,
        bounds,
        support: support || null,
        zIndex: null,
        wrongMessage: null,
        missingSupportMessage: null
      };
    }
    return {
      image: null,
      support: null,
      zIndex: null,
      wrongMessage: null,
      missingSupportMessage: null,
      ...entry
    };
  });

  const boxTotals = {};
  for (const piece of pieceList) {
    boxTotals[piece.box] = (boxTotals[piece.box] || 0) + 1;
  }

  const boxList = Object.entries(raw.boxes || {}).map(([id, [label, unlockAt = 0]]) => ({
    id,
    label,
    unlockAt,
    total: boxTotals[id] || 0
  }));

  return {
    ...raw,
    pieceList,
    boxList,
    boxTotals,
    alternatives: raw.alternatives || {},
    companions: Array.isArray(raw.companions) ? raw.companions : [],
    clue: raw.clue || null,
    scene: raw.scene || {
      image: 'generated_images/' + raw.id + '.png',
      alt: raw.name,
      bgPosition: 'center center',
      bgSize: 'cover',
      thumbPosition: 'center center',
      thumbSize: 'cover',
      aspectRatio: '3 / 2',
      celebration: 'sparkles'
    },
    nextLabel: raw.nextLabel || (i < totalLevels - 1 ? 'Siguiente habitación' : 'Volver al inicio')
  };
}

const rawLevels = window.KikiLevels?.levels || (typeof levels !== 'undefined' ? levels : []);
const gameLevels = rawLevels.map((raw, i) => normalizeLevel(raw, i, rawLevels.length));

function progressKey(data) {
  return 'kiki.' + data.id + '.v1';
}

function saved(data) {
  const values = read(progressKey(data), []);
  return Array.isArray(values) ? values : [];
}

function ensureFxLayer() {
  let layer = room.querySelector('.fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    room.append(layer);
  }
  return layer;
}

function setStatus(text, tone = '') {
  if (!message) return;
  message.textContent = text;
  message.classList.toggle('is-error', tone === 'error');
  message.classList.toggle('is-success', tone === 'success');
}

function isTouchCapable() {
  if (typeof window.KikiPlatform?.isTouchDevice === 'function') {
    return window.KikiPlatform.isTouchDevice();
  }
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function getDropPoint(event, ghostEl) {
  if (typeof window.KikiPlatform?.getDropPoint === 'function') {
    return window.KikiPlatform.getDropPoint(event, ghostEl);
  }
  if (ghostEl?.isConnected) {
    const rect = ghostEl.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  return { x: event.clientX, y: event.clientY };
}

function getSnapPadding(targetRect, isTouch) {
  if (typeof window.KikiPlatform?.getSnapPadding === 'function') {
    const result = window.KikiPlatform.getSnapPadding(targetRect, isTouch);
    if (result && Number.isFinite(result.padX) && Number.isFinite(result.padY)) {
      return {
        padX: Math.max(22, result.padX, targetRect.width / 2),
        padY: Math.max(22, result.padY, targetRect.height / 2)
      };
    }
  }
  const extra = isTouch ? 18 : 14;
  const minHalf = isTouch ? 26 : 22;
  return {
    padX: Math.max(minHalf, targetRect.width / 2 + extra),
    padY: Math.max(minHalf, targetRect.height / 2 + extra)
  };
}

let unlocked = Number(read('kiki.unlocked', 0)) || 0;
if (gameLevels.length) {
  unlocked = Math.min(Math.max(unlocked, 0), gameLevels.length - 1);
}

function unlock(i) {
  if (!gameLevels.length) return;
  unlocked = Math.max(unlocked, Math.min(i + 1, gameLevels.length - 1));
  write('kiki.unlocked', unlocked);
}

gameLevels.forEach((data, i) => {
  if (data.pieceList.length > 0 && saved(data).length >= data.pieceList.length) {
    unlock(i);
  }
});

let levelButtons = [];

function buildRoomsMenu() {
  if (roomsList) {
    roomsList.replaceChildren();
    levelButtons = gameLevels.map((data, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.page = 'game';
      button.dataset.level = String(i);
      button.dataset.sceneId = data.id;

      const thumb = document.createElement('span');
      thumb.className = 'room-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      const thumbImage = data.scene?.thumbImage || data.scene?.image;
      if (thumbImage) {
        thumb.style.backgroundImage = `url(${thumbImage})`;
        thumb.style.backgroundPosition = data.scene.thumbPosition || data.scene.bgPosition || 'center center';
        thumb.style.backgroundSize = data.scene.thumbSize || data.scene.bgSize || 'cover';
        thumb.style.backgroundRepeat = 'no-repeat';
      }

      const label = document.createElement('span');
      label.className = 'room-label';
      button.append(thumb, label);
      roomsList.append(button);
      return button;
    });
  } else {
    levelButtons = [...document.querySelectorAll('[data-level]')];
  }
}

function updateMenu() {
  levelButtons.forEach((button, i) => {
    const data = gameLevels[i];
    if (!data) return;
    button.disabled = i > unlocked;
    const total = data.pieceList.length;
    const count = Math.min(saved(data).length, total);
    const complete = total > 0 && count >= total;
    button.classList.toggle('is-complete', complete);
    const suffix = button.disabled ? ' 🔒' : ' · ' + count + '/' + total + (complete ? ' ✦' : '');
    const labelEl = button.querySelector('.room-label');
    if (labelEl) labelEl.textContent = data.name + suffix;
    else button.textContent = data.name + suffix;
  });
}

buildRoomsMenu();
updateMenu();

function createPieceArt(piece, forRoom = false) {
  const art = document.createElement('span');
  art.className = 'sprite';
  art.style.backgroundRepeat = 'no-repeat';

  if (piece.image) {
    art.style.backgroundImage = `url(${piece.image})`;
    art.style.backgroundSize = forRoom && piece.fit === 'fill'
      ? '100% 100%'
      : forRoom && piece.fit === 'repeat-x' ? '17% 100%' : 'contain';
    if (forRoom && piece.fit === 'repeat-x') art.style.backgroundRepeat = 'repeat-x';
    art.style.backgroundPosition = 'center center';
    return art;
  }

  const [x, y, width, height] = piece.crop;
  const [sheetW, sheetH] = level.size;
  art.style.backgroundImage = `url(generated_images/${level.sheet}.png)`;
  art.style.backgroundSize = `${(sheetW / width) * 100}% ${(sheetH / height) * 100}%`;
  const posX = sheetW === width ? 0 : (x / (sheetW - width)) * 100;
  const posY = sheetH === height ? 0 : (y / (sheetH - height)) * 100;
  art.style.backgroundPosition = `${posX}% ${posY}%`;
  return art;
}

function applyRoomScene(data) {
  const scene = data.scene || {};
  room.setAttribute('aria-label', data.name);
  room.dataset.scene = data.id;
  if (scene.celebration) room.dataset.celebration = scene.celebration;
  else delete room.dataset.celebration;

  room.style.aspectRatio = scene.aspectRatio || '3 / 2';
  if (scene.image) {
    room.style.backgroundImage = `url(${scene.image})`;
    room.style.backgroundPosition = scene.bgPosition || 'center center';
    room.style.backgroundSize = scene.bgSize || 'cover';
    room.style.backgroundRepeat = 'no-repeat';
  } else {
    room.style.backgroundImage = '';
    room.style.backgroundPosition = '';
    room.style.backgroundSize = '';
  }

  const roomBg = room.querySelector('.room-bg') || room.querySelector(':scope > img');
  if (roomBg && scene.image) {
    roomBg.src = scene.image;
    roomBg.alt = scene.alt || data.name;
    roomBg.draggable = false;
    roomBg.style.objectFit = 'cover';
    roomBg.style.objectPosition = scene.bgPosition || 'center center';
    const usesSlicedSheet = Boolean(scene.bgSize && !/^(cover|contain|100%\s+100%)$/i.test(scene.bgSize.trim()));
    roomBg.style.opacity = usesSlicedSheet ? '0' : '';
  }
}

function renderCompanions(data, fxLayer) {
  room.querySelectorAll('.companion, .chester-companion, .guest').forEach(el => el.remove());
  for (const comp of data.companions || []) {
    const el = document.createElement('div');
    el.className = 'companion';
    el.dataset.companion = comp.id;
    if (comp.alt) {
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', comp.alt);
    } else {
      el.setAttribute('aria-hidden', 'true');
    }
    el.style.left = comp.left + '%';
    el.style.bottom = comp.bottom + '%';
    el.style.height = comp.height + '%';
    if (comp.aspectRatio) el.style.aspectRatio = comp.aspectRatio;
    el.style.backgroundImage = `url(${comp.image})`;
    el.style.backgroundPosition = comp.bgPosition || 'center center';
    el.style.backgroundSize = comp.bgSize || 'contain';
    el.style.backgroundRepeat = 'no-repeat';
    if (comp.flipX) el.style.transform = 'scaleX(-1)';
    if (comp.zIndex != null) el.style.zIndex = String(comp.zIndex);
    room.insertBefore(el, fxLayer);
  }
}

function loadLevel(i, { showCompletion = false } = {}) {
  if (i > unlocked || !gameLevels[i]) return;
  if (drag) cancel({ type: 'blur' });
  clearActiveTimers();

  index = i;
  level = gameLevels[i];
  selected = null;
  openBox = null;
  suppressRoomClickUntil = 0;
  write('kiki.last', i);

  targets.forEach(target => target.remove());
  targets.length = 0;
  items.length = 0;
  pieceById.clear();
  boxById.clear();
  tray.replaceChildren();
  if (boxesContainer) boxesContainer.replaceChildren();
  else inventory.querySelectorAll('.box').forEach(box => box.remove());

  const fxLayer = ensureFxLayer();
  fxLayer.replaceChildren();

  if (roomTitle) roomTitle.textContent = level.name;
  applyRoomScene(level);
  renderCompanions(level, fxLayer);
  inventory.dataset.scene = level.id;

  const restored = saved(level);
  const alternatives = level.alternatives || {};

  for (const boxInfo of level.boxList) {
    boxById.set(boxInfo.id, boxInfo);
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'box';
    box.dataset.box = boxInfo.id;
    box.dataset.label = boxInfo.label;
    const counter = document.createElement('span');
    counter.className = 'count';
    box.append(boxInfo.label, counter);
    if (boxesContainer) boxesContainer.append(box);
    else inventory.insertBefore(box, tray);
  }
  boxes = [...inventory.querySelectorAll('.box')];

  for (const piece of level.pieceList) {
    pieceById.set(piece.id, piece);

    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'item';
    item.dataset.item = piece.id;
    item.dataset.box = piece.box;
    item.dataset.level = level.id;
    item.dataset.label = piece.label;
    item.append(createPieceArt(piece), piece.label);
    tray.append(item);
    items.push(item);
    bindItem(item);

    const [left, top, width, height] = piece.bounds;
    const target = document.createElement('button');
    target.type = 'button';
    target.className = 'target';
    target.dataset.target = piece.id;
    if (piece.support) target.dataset.support = piece.support;
    target.setAttribute('aria-label', 'Colocar ' + piece.label);
    Object.assign(target.style, {
      left: left + '%',
      top: top + '%',
      width: width + '%',
      height: height + '%'
    });
    target.append(createPieceArt(piece, true));
    room.insertBefore(target, fxLayer);
    targets.push(target);

    let alternate = null;
    const alt = alternatives[piece.id];
    if (alt) {
      alternate = target.cloneNode(true);
      const altX = Array.isArray(alt) ? alt[0] : alt.left;
      const altY = Array.isArray(alt) ? alt[1] : alt.top;
      const hasBaseOverride = Array.isArray(alt) ? alt.length >= 3 : 'support' in alt;
      const base = hasBaseOverride ? (Array.isArray(alt) ? alt[2] : alt.support) : piece.support;
      if (base) alternate.dataset.support = base;
      else delete alternate.dataset.support;
      alternate.style.left = altX + '%';
      alternate.style.top = altY + '%';
      alternate.dataset.alternate = 'true';
      room.insertBefore(alternate, fxLayer);
      targets.push(alternate);
    }

    const savedTarget = alternate && restored.includes(piece.id + ':alt')
      ? alternate
      : restored.includes(piece.id) ? target : null;
    if (savedTarget && available(savedTarget)) {
      markPlaced(item, savedTarget);
    }
  }

  for (const box of boxes) {
    const firstItem = items.find(item => item.dataset.box === box.dataset.box);
    if (firstItem && level.id !== 'atico') {
      const icon = firstItem.firstElementChild.cloneNode();
      box.append(icon);
    }
    box.onclick = () => {
      if (drag || box.disabled) return;
      openBox = box;
      selected = null;
      render();
      setStatus('Elegí un objeto para colocarlo.');
    };
  }

  const alreadyComplete = items.length > 0 && items.every(item => item.disabled);
  completionDismissed = alreadyComplete && !showCompletion;
  render();
  setStatus(alreadyComplete ? level.ending : level.intro, alreadyComplete ? 'success' : '');
  requestAnimationFrame(() => window.KikiPlatform?.updateLayout?.());
}

function available(target) {
  return !target.dataset.support || items.some(item => item.dataset.item === target.dataset.support && item.disabled);
}

function missingSupport(item) {
  const spots = targets.filter(target => target.dataset.target === item.dataset.item);
  if (!spots.length) return null;
  if (!spots.some(available)) {
    return items.find(base => base.dataset.item === spots[0].dataset.support) || null;
  }
  return null;
}

function markPlaced(item, target) {
  item.disabled = true;
  target.disabled = true;
  target.classList.add('done');
  target.classList.remove('is-hint', 'is-snap-hover');
  const piece = pieceById.get(item.dataset.item);
  if (piece?.zIndex != null) {
    target.style.zIndex = String(piece.zIndex);
  }
}

function saveProgress() {
  const placed = targets
    .filter(target => target.disabled)
    .map(target => target.dataset.target + (target.dataset.alternate ? ':alt' : ''));
  write(progressKey(level), placed);
  if (items.length > 0 && placed.length >= items.length) {
    unlock(index);
  }
  updateMenu();
}

function placedCount() {
  return items.filter(item => item.disabled).length;
}

function syncCompletionUI(complete) {
  const nextLabel = level.nextLabel || (index < gameLevels.length - 1 ? 'Siguiente habitación' : 'Volver al inicio');
  if (advance) advance.textContent = nextLabel;
  if (advanceBar) advanceBar.textContent = nextLabel;

  if (completionOverlay) {
    if (complete) {
      if (completionTitle) completionTitle.textContent = '¡Habitación completa!';
      if (completionMessage) completionMessage.textContent = level.ending;
      if (completionStats) {
        completionStats.textContent = `${level.name} · ${items.length}/${items.length} objetos colocados`;
      }
    }
    completionOverlay.hidden = !complete || completionDismissed;
    if (completedBar) completedBar.hidden = !complete || !completionDismissed;
    if (advance) advance.hidden = !complete;
    if (again) again.hidden = !complete;
  } else {
    if (advance) advance.hidden = !complete;
    if (again) again.hidden = !complete;
  }
}

function render(showHint = false) {
  if (!level) return;
  const count = placedCount();
  const total = items.length;
  const complete = total > 0 && count >= total;

  if (roomProgress) roomProgress.textContent = `${count}/${total}`;
  if (hint) {
    hint.disabled = !selected || complete;
    hint.setAttribute('aria-pressed', String(Boolean(showHint)));
  }

  if (showHint && message) {
    message.classList.remove('is-error');
  }

  const clue = level.clue;
  const clueReady = Boolean(clue && items.some(item => item.dataset.item === clue.pieceId && item.disabled));
  if (bookClue) {
    bookClue.hidden = !clueReady;
    if (clue?.buttonLabel) bookClue.textContent = clue.buttonLabel;
  }

  inventory.hidden = complete;
  room.classList.toggle('complete', complete);
  if (solveLevel) {
    solveLevel.hidden = !showSolveButton?.checked || complete;
  }

  syncCompletionUI(complete);

  for (const box of boxes) {
    const boxId = box.dataset.box;
    const boxInfo = boxById.get(boxId) || { unlockAt: 0, total: 0 };
    const remaining = items.filter(item => item.dataset.box === boxId && !item.disabled);
    const totalInBox = level.boxTotals?.[boxId] ?? boxInfo.total;
    const countEl = box.querySelector('.count');
    if (countEl) countEl.textContent = remaining.length;

    const locked = count < boxInfo.unlockAt && remaining.length === totalInBox && remaining.length > 0;
    box.classList.toggle('locked', locked);
    box.disabled = !remaining.length || locked;
    box.title = locked ? 'Se abre al colocar ' + boxInfo.unlockAt + ' objetos' : '';
    box.setAttribute('aria-pressed', String(box === openBox && !box.disabled));
  }

  for (const item of items) {
    item.hidden = item.disabled || item.dataset.box !== openBox?.dataset.box;
    item.setAttribute('aria-pressed', String(selected === item));
  }

  const revealAll = Boolean(showAllHints?.checked);
  for (const target of targets) {
    const isHinted = !target.disabled && (revealAll || (showHint && available(target) && target.dataset.target === selected?.dataset.item));
    target.hidden = !target.disabled && !isHinted;
    target.classList.toggle('is-hint', isHinted);
  }
}

hint?.addEventListener('click', () => {
  if (!selected || drag) return;
  if (hint.getAttribute('aria-pressed') === 'true') {
    render(false);
  } else {
    practice.request(selected);
  }
});

function triggerInvalidItemFeedback(item) {
  if (!item) return;
  const existing = itemInvalidTimers.get(item);
  if (existing) clearTimeout(existing);
  item.classList.remove('is-invalid');
  void item.offsetWidth;
  item.classList.add('is-invalid');
  const timerId = scheduleTimer(() => {
    item.classList.remove('is-invalid');
    itemInvalidTimers.delete(item);
  }, 450);
  itemInvalidTimers.set(item, timerId);
}

function spawnPlacementBurst(target) {
  const fxLayer = ensureFxLayer();
  const cx = parseFloat(target.style.left) + parseFloat(target.style.width) / 2;
  const cy = parseFloat(target.style.top) + parseFloat(target.style.height) / 2;
  const burst = document.createElement('span');
  burst.className = 'fx-burst';
  burst.setAttribute('aria-hidden', 'true');
  burst.style.left = cx + '%';
  burst.style.top = cy + '%';
  fxLayer.append(burst);
  scheduleTimer(() => burst.remove(), 750);
}

function select(item) {
  const base = missingSupport(item);
  if (base) {
    selected = null;
    render();
    triggerInvalidItemFeedback(item);
    const piece = pieceById.get(item.dataset.item);
    const baseBoxLabel = boxById.get(base.dataset.box)?.label || level.boxes?.[base.dataset.box]?.[0] || '';
    const text = piece?.missingSupportMessage
      || 'Primero colocá «' + (base.dataset.label || base.textContent.trim()) + '» de la caja ' + baseBoxLabel + '.';
    setStatus(text, 'error');
    return;
  }
  const keepHint = selected === item && hint?.getAttribute('aria-pressed') === 'true';
  suppressRoomClickUntil = 0;
  selected = item;
  render(keepHint);
  if (!keepHint) setStatus('Arrastrá el objeto o tocá su lugar.');
}

function handleInvalidPlacement(item) {
  if (!item) return;
  const piece = pieceById.get(item.dataset.item);
  triggerInvalidItemFeedback(item);
  setStatus(piece?.wrongMessage || 'Probá en otro lugar.', 'error');
}

function spawnSnapGlide(fromRect, target) {
  if (!fromRect || !target || !fromRect.width || !fromRect.height) return;
  if (document.body.classList.contains('still')) return;
  if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const spriteEl = target.firstElementChild;
  if (!spriteEl) return;
  const toRect = getTargetRect(target);
  const flyer = spriteEl.cloneNode(true);
  flyer.classList.add('snap-glide');
  flyer.style.left = (fromRect.left + fromRect.width / 2) + 'px';
  flyer.style.top = (fromRect.top + fromRect.height / 2) + 'px';
  flyer.style.width = fromRect.width + 'px';
  flyer.style.height = fromRect.height + 'px';
  document.body.append(flyer);
  requestAnimationFrame(() => {
    flyer.style.left = (toRect.left + toRect.width / 2) + 'px';
    flyer.style.top = (toRect.top + toRect.height / 2) + 'px';
    flyer.style.width = toRect.width + 'px';
    flyer.style.height = toRect.height + 'px';
    flyer.style.opacity = '0.2';
  });
  scheduleTimer(() => flyer.remove(), 260);
}

function place(target, fromRect = null) {
  if (!selected) return;
  if (!target || target.disabled || !available(target) || target.dataset.target !== selected.dataset.item) {
    handleInvalidPlacement(selected);
    return;
  }

  const previouslyLocked = boxes.filter(box => box.classList.contains('locked'));
  const placedItem = selected;
  practice.clear(placedItem);
  markPlaced(placedItem, target);

  if (fromRect) spawnSnapGlide(fromRect, target);
  target.classList.add('just-placed');
  scheduleTimer(() => target.classList.remove('just-placed'), 650);
  spawnPlacementBurst(target);

  saveProgress();
  selected = null;

  const isComplete = items.length > 0 && items.every(item => item.disabled);
  if (isComplete) {
    completionDismissed = false;
  }
  render(false);

  const newlyUnlocked = previouslyLocked.filter(box => !box.classList.contains('locked') && !box.disabled);
  for (const box of newlyUnlocked) {
    box.classList.add('just-unlocked');
    scheduleTimer(() => box.classList.remove('just-unlocked'), 900);
  }

  if (isComplete) {
    setStatus(level.ending, 'success');
    requestAnimationFrame(() => advance?.focus?.());
  } else if (newlyUnlocked.length) {
    setStatus('¡Se abrió la caja de ' + newlyUnlocked[0].dataset.label + '!', 'success');
  } else if (openBox?.disabled) {
    setStatus('¡Muy bien! Abrí otra caja.', 'success');
  } else {
    setStatus('¡Muy bien!', 'success');
  }
}

function getTargetRect(target) {
  const rect = room.getBoundingClientRect();
  const left = rect.left + rect.width * parseFloat(target.style.left) / 100;
  const top = rect.top + rect.height * parseFloat(target.style.top) / 100;
  const width = rect.width * parseFloat(target.style.width) / 100;
  const height = rect.height * parseFloat(target.style.height) / 100;
  return { left, top, width, height, right: left + width, bottom: top + height };
}

// Hidden destinations have no DOM bounds. Use the same room coordinates
// for taps and drags, with generous padding around pieces for fingertips.
function findMatchingTarget(x, y, isTouch, { visibleOnly = false } = {}) {
  if (!selected) return null;
  let best = null;
  let bestDist = Infinity;

  for (const candidate of targets) {
    if (candidate.disabled) continue;
    if (visibleOnly && candidate.hidden) continue;
    if (!available(candidate) || candidate.dataset.target !== selected.dataset.item) continue;

    const targetRect = getTargetRect(candidate);
    const { padX, padY } = getSnapPadding(targetRect, isTouch);
    const cx = targetRect.left + targetRect.width / 2;
    const cy = targetRect.top + targetRect.height / 2;
    const dx = Math.abs(x - cx);
    const dy = Math.abs(y - cy);

    if (dx <= padX && dy <= padY) {
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }
  }
  return best;
}

function clearSnapHover() {
  for (const target of targets) {
    target.classList.remove('is-snap-hover');
  }
}

function updateSnapHover(x, y, isTouch) {
  const hovered = findMatchingTarget(x, y, isTouch, { visibleOnly: true });
  for (const target of targets) {
    target.classList.toggle('is-snap-hover', target === hovered);
  }
}

function pointInRect(x, y, rect) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function placeAt(x, y, isTouch = isTouchCapable()) {
  if (!selected) return;
  const target = findMatchingTarget(x, y, isTouch);
  place(target);
}

function showClue() {
  if (!level?.clue?.message) return;
  setStatus(level.clue.message);
}

bookClue?.addEventListener('click', showClue);

room.addEventListener('click', event => {
  if (drag || Date.now() < suppressRoomClickUntil) return;

  if (!selected && level?.clue?.pieceId) {
    const clueTarget = targets.find(t => t.dataset.target === level.clue.pieceId && t.classList.contains('done'));
    if (clueTarget && pointInRect(event.clientX, event.clientY, clueTarget.getBoundingClientRect())) {
      showClue();
      return;
    }
  }

  if (!selected) return;
  const target = event.target.closest('.target');
  if (target && !target.disabled) {
    place(target);
  } else {
    placeAt(event.clientX, event.clientY, isTouchCapable());
  }
});

function computeGhostSize(piece, isTouch) {
  const roomRect = room.getBoundingClientRect();
  const bounds = piece?.bounds;
  if (!bounds || !roomRect.width || !roomRect.height) {
    return { width: 84, height: 84 };
  }

  let w = roomRect.width * (bounds[2] / 100);
  let h = roomRect.height * (bounds[3] / 100);
  if (!w || !h) return { width: 84, height: 84 };

  const minDim = isTouch ? 64 : 56;
  const maxW = isTouch ? 168 : 176;
  const maxH = isTouch ? 156 : 164;

  const largest = Math.max(w, h);
  if (largest < minDim) {
    const scale = minDim / largest;
    w *= scale;
    h *= scale;
  }

  const downScale = Math.min(1, maxW / w, maxH / h);
  w *= downScale;
  h *= downScale;

  return { width: Math.round(w), height: Math.round(h) };
}

function cleanupDragState() {
  if (!drag) return;
  const { item, ghost, active } = drag;
  ghost?.remove();
  item?.classList.remove('is-dragging-source');
  if (active) {
    room.classList.remove('is-dragging');
    document.body.classList.remove('is-dragging');
    window.KikiPlatform?.setDragging?.(false);
  }
  clearSnapHover();
  drag = null;
}

function cancel(event) {
  if (!drag || (event.type !== 'blur' && event.pointerId !== drag.id)) return;
  const wasActive = drag.active;
  cleanupDragState();
  if (wasActive) {
    selected = null;
    render();
    setStatus('Elegí un objeto para colocarlo.');
  }
}
window.addEventListener('blur', cancel);

function bindItem(item) {
  const icon = item.firstElementChild;
  const piece = pieceById.get(item.dataset.item);

  item.addEventListener('click', event => {
    if (!drag && event.detail === 0) select(item);
  });

  item.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    select(item);
    if (!selected) return;

    try { item.setPointerCapture(event.pointerId); } catch {}
    const isTouch = event.pointerType === 'touch';
    const ghost = icon.cloneNode();
    ghost.classList.add('ghost');
    if (isTouch) ghost.classList.add('is-touch');

    const { width, height } = computeGhostSize(piece, isTouch);
    ghost.style.width = width + 'px';
    ghost.style.height = height + 'px';

    drag = {
      id: event.pointerId,
      item,
      startX: event.clientX,
      startY: event.clientY,
      isTouch,
      ghost,
      active: false
    };
  });

  item.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const { ghost, startX, startY, isTouch } = drag;
    if (!drag.active) {
      if (Math.hypot(event.clientX - startX, event.clientY - startY) < 6) return;
      drag.active = true;
      document.body.append(ghost);
      drag.item.classList.add('is-dragging-source');
      room.classList.add('is-dragging');
      document.body.classList.add('is-dragging');
      window.KikiPlatform?.setDragging?.(true);
    }
    ghost.style.left = event.clientX + 'px';
    ghost.style.top = event.clientY + 'px';

    const dropPoint = getDropPoint(event, ghost);
    updateSnapHover(dropPoint.x, dropPoint.y, isTouch);
  });

  item.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const { active, isTouch, ghost } = drag;
    if (active) {
      ghost.style.left = event.clientX + 'px';
      ghost.style.top = event.clientY + 'px';
    }
    const dropPoint = active ? getDropPoint(event, ghost) : { x: event.clientX, y: event.clientY };
    const fromRect = active && ghost?.isConnected ? ghost.getBoundingClientRect() : null;
    cleanupDragState();

    // Tap without dragging keeps item selected for tap-to-place.
    if (!active) return;

    suppressRoomClickUntil = Date.now() + 80;

    // First check if the visual ghost center snaps onto a valid target (even near room edges).
    const matched = findMatchingTarget(dropPoint.x, dropPoint.y, isTouch);
    if (matched) {
      place(matched, fromRect);
      return;
    }

    // Dropping back over the tray or clearly outside the room cancels cleanly with no error.
    const roomRect = room.getBoundingClientRect();
    const trayRect = inventory.getBoundingClientRect();
    const insideRoom = pointInRect(dropPoint.x, dropPoint.y, roomRect);
    const overTray = pointInRect(dropPoint.x, dropPoint.y, trayRect)
      || (!insideRoom && pointInRect(event.clientX, event.clientY, trayRect));

    if (!insideRoom || overTray) {
      selected = null;
      render();
      setStatus('Elegí un objeto para colocarlo.');
      return;
    }

    handleInvalidPlacement(selected);
  });

  item.addEventListener('pointercancel', cancel);
  item.addEventListener('lostpointercapture', cancel);
}

if ('serviceWorker' in navigator) {
  const current = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (current && !drag) location.reload();
  }, { once: true });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
}

function navigateTo(page, levelIndex) {
  if (drag) cancel({ type: 'blur' });
  if (completionOverlay) completionOverlay.hidden = true;

  if (page === 'game') {
    const requested = levelIndex !== undefined && levelIndex !== ''
      ? Number(levelIndex)
      : Number(read('kiki.last', unlocked));
    const targetIndex = Number.isInteger(requested) && requested >= 0 && requested <= unlocked && gameLevels[requested]
      ? requested
      : unlocked;
    loadLevel(targetIndex);
  }

  gameScreen.hidden = page !== 'game';
  homeScreen.hidden = !gameScreen.hidden;
  homeScreen.querySelectorAll('.menu').forEach(panel => {
    panel.hidden = panel.id !== page;
  });

  const targetSection = document.getElementById(page);
  targetSection?.querySelector('button:not(:disabled)')?.focus();
  window.scrollTo(0, 0);
  if (page === 'game') {
    requestAnimationFrame(() => window.KikiPlatform?.updateLayout?.());
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-page]');
  if (!button || button.disabled) return;
  navigateTo(button.dataset.page, button.dataset.level);
});

const prefersReducedMotion = typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
  : false;
const savedStill = read('kiki.still', null);
const initialStill = typeof savedStill === 'boolean' ? savedStill : prefersReducedMotion;
if (still) {
  still.checked = initialStill;
  document.body.classList.toggle('still', initialStill);
  still.addEventListener('change', () => {
    document.body.classList.toggle('still', still.checked);
    write('kiki.still', still.checked);
  });
}

resetProgress?.addEventListener('click', () => {
  const confirmed = window.confirm('¿Querés reiniciar todo tu progreso en Kiki\'s Room? Se borrarán los objetos colocados y las habitaciones desbloqueadas.');
  if (!confirmed) return;

  for (const data of gameLevels) {
    removeKey(progressKey(data));
  }
  removeKey('kiki.unlocked');
  removeKey('kiki.last');
  if (unlockAll?.checked) {
    unlockAll.checked = false;
    write('kiki.testing.unlockAll', false);
  }
  unlocked = 0;
  practice?.reset?.();
  updateMenu();

  if (!gameScreen.hidden) {
    loadLevel(0);
  } else {
    level = null;
    index = null;
  }
  setStatus('Progreso reiniciado.');
});

kikiSecret?.addEventListener('click', () => {
  const settingsPanel = homeScreen.querySelector('#settings');
  if (settingsPanel && !settingsPanel.hidden) {
    kikiPresses += 1;
    if (kikiPresses >= 10) {
      secretPractice.hidden = false;
      unlockAll.checked = read('kiki.testing.unlockAll', false) === true;
      showAllHints.checked = read('kiki.testing.showAllHints', false) === true;
      showSolveButton.checked = read('kiki.testing.showSolveButton', false) === true;
      kikiSecret.setAttribute('aria-label', 'Ajuste secreto desbloqueado');
    }
  }
});

unlockAll?.addEventListener('change', () => {
  write('kiki.testing.unlockAll', unlockAll.checked);
  if (unlockAll.checked) {
    unlocked = Math.max(0, gameLevels.length - 1);
  } else {
    unlocked = gameLevels.reduce((highest, data, i) =>
      data.pieceList.length > 0 && saved(data).length >= data.pieceList.length
        ? Math.max(highest, Math.min(i + 1, gameLevels.length - 1))
        : highest, 0);
  }
  write('kiki.unlocked', unlocked);
  updateMenu();
});

showAllHints?.addEventListener('change', () => {
  write('kiki.testing.showAllHints', showAllHints.checked);
  render();
});

hideSecret?.addEventListener('click', () => {
  secretPractice.hidden = true;
  kikiPresses = 0;
});

showSolveButton?.addEventListener('change', () => {
  write('kiki.testing.showSolveButton', showSolveButton.checked);
  render();
});

function replayCurrentLevel() {
  if (!level) return;
  items.forEach(item => practice.clear(item));
  clearActiveTimers();
  for (const target of targets) {
    target.disabled = false;
    target.classList.remove('done', 'just-placed', 'is-hint', 'is-snap-hover');
    target.style.zIndex = '';
  }
  for (const item of items) {
    item.disabled = false;
    item.classList.remove('is-dragging-source', 'is-invalid');
  }
  for (const box of boxes) {
    box.classList.remove('just-unlocked');
  }
  room.querySelector('.fx-layer')?.replaceChildren();
  saveProgress();
  selected = null;
  openBox = null;
  completionDismissed = false;
  render();
  setStatus(level.intro);
}

function advanceToNextLevel() {
  if (index >= gameLevels.length - 1) {
    navigateTo('menu');
  } else {
    loadLevel(index + 1);
    window.scrollTo(0, 0);
  }
}

again?.addEventListener('click', replayCurrentLevel);
againBar?.addEventListener('click', replayCurrentLevel);
advance?.addEventListener('click', advanceToNextLevel);
advanceBar?.addEventListener('click', advanceToNextLevel);

viewRoom?.addEventListener('click', () => {
  completionDismissed = true;
  render();
  reopenCompletion?.focus?.();
});

reopenCompletion?.addEventListener('click', () => {
  completionDismissed = false;
  render();
  advance?.focus?.();
});

solveLevel?.addEventListener('click', () => {
  if (!level) return;
  write(progressKey(level), level.pieceList.map(piece => piece.id));
  unlock(index);
  updateMenu();
  loadLevel(index, { showCompletion: true });
});

// Secret Settings: Visual Position Editor Mode
const editorMode = document.querySelector('#editor-mode');
const editorBar = document.querySelector('#editor-bar');
const editorInfo = document.querySelector('#editor-info');
const editorSmaller = document.querySelector('#editor-smaller');
const editorLarger = document.querySelector('#editor-larger');
const editorCopy = document.querySelector('#editor-copy');
let editorSelectedEl = null;
let editorDrag = null;

function round1(n) {
  return Math.round(n * 10) / 10;
}

function updateEditorInfo() {
  if (!editorInfo) return;
  if (!editorSelectedEl) {
    editorInfo.textContent = 'Tocá o arrastrá un objeto';
    return;
  }
  if (editorSelectedEl.classList.contains('companion')) {
    const id = editorSelectedEl.dataset.companion || 'companion';
    editorInfo.textContent = `${id}: left ${round1(parseFloat(editorSelectedEl.style.left))}, bottom ${round1(parseFloat(editorSelectedEl.style.bottom))}, h ${round1(parseFloat(editorSelectedEl.style.height))}`;
  } else {
    const id = editorSelectedEl.dataset.target;
    editorInfo.textContent = `${id}: [${round1(parseFloat(editorSelectedEl.style.left))}, ${round1(parseFloat(editorSelectedEl.style.top))}, ${round1(parseFloat(editorSelectedEl.style.width))}, ${round1(parseFloat(editorSelectedEl.style.height))}]`;
  }
}

function syncEditorUI() {
  const on = Boolean(editorMode?.checked);
  room.classList.toggle('editor-active', on);
  if (editorBar) editorBar.hidden = !on;
  if (!on && editorSelectedEl) {
    editorSelectedEl.classList.remove('editor-selected');
    editorSelectedEl = null;
  }
  updateEditorInfo();
}

editorMode?.addEventListener('change', () => {
  write('kiki.testing.editorMode', editorMode.checked);
  syncEditorUI();
});

kikiSecret?.addEventListener('click', () => {
  if (editorMode && !secretPractice.hidden) {
    editorMode.checked = read('kiki.testing.editorMode', false) === true;
    syncEditorUI();
  }
});

room.addEventListener('pointerdown', event => {
  if (!editorMode?.checked) return;
  const el = event.target.closest('.target:not([data-alternate="true"]), .companion');
  if (!el) return;
  event.preventDefault();
  event.stopPropagation();
  if (editorSelectedEl && editorSelectedEl !== el) {
    editorSelectedEl.classList.remove('editor-selected');
  }
  editorSelectedEl = el;
  el.classList.add('editor-selected');
  el.setPointerCapture?.(event.pointerId);
  const rect = room.getBoundingClientRect();
  editorDrag = {
    el,
    id: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    roomW: rect.width,
    roomH: rect.height,
    origLeft: parseFloat(el.style.left) || 0,
    origTop: parseFloat(el.style.top) || 0,
    origBottom: parseFloat(el.style.bottom) || 0,
    isComp: el.classList.contains('companion')
  };
  updateEditorInfo();
}, true);

room.addEventListener('pointermove', event => {
  if (!editorDrag || event.pointerId !== editorDrag.id) return;
  event.preventDefault();
  const dx = (event.clientX - editorDrag.startX) / editorDrag.roomW * 100;
  const dy = (event.clientY - editorDrag.startY) / editorDrag.roomH * 100;
  editorDrag.el.style.left = round1(editorDrag.origLeft + dx) + '%';
  if (editorDrag.isComp) {
    editorDrag.el.style.bottom = round1(editorDrag.origBottom - dy) + '%';
  } else {
    editorDrag.el.style.top = round1(editorDrag.origTop + dy) + '%';
  }
  updateEditorInfo();
}, true);

function endEditorDrag(event) {
  if (!editorDrag || event.pointerId !== editorDrag.id) return;
  editorDrag = null;
}
room.addEventListener('pointerup', endEditorDrag, true);
room.addEventListener('pointercancel', endEditorDrag, true);

function scaleEditorSelection(delta) {
  if (!editorSelectedEl) return;
  if (editorSelectedEl.classList.contains('companion')) {
    const h = Math.max(5, round1((parseFloat(editorSelectedEl.style.height) || 20) + delta));
    editorSelectedEl.style.height = h + '%';
  } else {
    const w = parseFloat(editorSelectedEl.style.width) || 10;
    const h = parseFloat(editorSelectedEl.style.height) || 10;
    const ratio = h / Math.max(1, w);
    const nw = Math.max(3, round1(w + delta));
    const nh = Math.max(3, round1(nw * ratio));
    editorSelectedEl.style.width = nw + '%';
    editorSelectedEl.style.height = nh + '%';
  }
  updateEditorInfo();
}

editorSmaller?.addEventListener('click', () => scaleEditorSelection(-1));
editorLarger?.addEventListener('click', () => scaleEditorSelection(1));

editorCopy?.addEventListener('click', async () => {
  if (!level) return;
  const piecesOut = {};
  for (const t of targets) {
    if (t.dataset.alternate === 'true') continue;
    piecesOut[t.dataset.target] = [
      round1(parseFloat(t.style.left)),
      round1(parseFloat(t.style.top)),
      round1(parseFloat(t.style.width)),
      round1(parseFloat(t.style.height))
    ];
  }
  const compOut = {};
  for (const c of room.querySelectorAll('.companion')) {
    compOut[c.dataset.companion || 'companion'] = {
      left: round1(parseFloat(c.style.left)),
      bottom: round1(parseFloat(c.style.bottom)),
      height: round1(parseFloat(c.style.height))
    };
  }
  const text = JSON.stringify({ level: level.id, companions: compOut, pieces: piecesOut }, null, 2);
  try {
    await navigator.clipboard.writeText(text);
    setStatus('¡Coordenadas copiadas al portapapeles!', 'success');
  } catch {
    window.prompt('Copiá las coordenadas:', text);
  }
});
