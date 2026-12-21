const message = document.querySelector('#status');
const levelButtons = document.querySelectorAll('[data-level]');
const advance = document.querySelector('#advance');
const solveLevel = document.querySelector('#solve-level');
const again = document.querySelector('#again');
let level, index, boxes, selected, drag, openBox;
const memory = new Map();
function read(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  memory.set(key, value);
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function progressKey(data) { return 'kiki.' + data.id + '.v1'; }
function saved(data) {
  const values = read(progressKey(data), []);
  return Array.isArray(values) ? values : [];
}
let unlocked = Number(read('kiki.unlocked', 0)) || 0;
function updateMenu() {
  levelButtons.forEach((button, i) => {
    button.disabled = i > unlocked;
    const count = saved(levels[i]).length;
    button.textContent = levels[i].name + (button.disabled ? ' 🔒' : ' · ' + count + '/' + levels[i].pieces.length);
  });
}
function unlock(i) {
  unlocked = Math.max(unlocked, Math.min(i + 1, levels.length - 1));
  write('kiki.unlocked', unlocked);
}
levels.forEach((data,i) => {
  if (saved(data).length === data.pieces.length) unlock(i);
});
updateMenu();
const hint = document.querySelector('#hint');
const items = [], targets = [];
const room = document.querySelector('.room');
const tray = document.querySelector('.items');
const inventory = document.querySelector('.tray');
function sprite([x, y, width, height]) {
  const art = document.createElement('span');
  art.style.backgroundImage = 'url(generated_images/' + level.sheet + '.png)';
  art.className = 'sprite';
  art.style.backgroundSize = (level.size[0] / width * 100) + '% ' + (level.size[1] / height * 100) + '%';
  art.style.backgroundPosition = (x / (level.size[0] - width) * 100) + '% ' + (y / (level.size[1] - height) * 100) + '%';
  return art;
}

function loadLevel(i) {
  if (i > unlocked || !levels[i]) return;
  if (drag) cancel({ type: 'blur' });
  index = i;
  level = levels[i];
  selected = openBox = null;
  write('kiki.last', i);
  targets.forEach(target => target.remove());
  targets.length = items.length = 0;
  tray.replaceChildren();
  inventory.querySelectorAll('.box').forEach(box => box.remove());
  document.querySelector('#game h1').textContent = level.name;
  room.setAttribute('aria-label', level.name);
  room.dataset.scene = level.id;
  room.querySelector('.chester-companion')?.remove();
  if (level.id === 'jardin') {
    const companion = document.createElement('img');
    companion.className = 'chester-companion';
    companion.src = 'generated_images/chester.png';
    companion.alt = 'Chester, el poodle de Kiki';
    companion.draggable = false;
    room.append(companion);
  }
  room.querySelector('img').alt = index ? '' : 'Ático al atardecer con un ventanal a la izquierda';
  inventory.dataset.scene = level.id;

  const restored = saved(level);
  const alternatives = level.alternatives;
  for (const [key, [label]] of Object.entries(level.boxes)) {
    const box = document.createElement('button');
    box.className = 'box';
    box.dataset.box = key;
    const counter = document.createElement('span');
    counter.className = 'count';
    box.append(label, counter);
    inventory.insertBefore(box, tray);
  }
  boxes = inventory.querySelectorAll('.box');
  for (const [id, label, box, crop, [left, top, width, height], support] of level.pieces) {
    const item = document.createElement('button');
    item.className = 'item';
    item.dataset.item = id;
    item.dataset.box = box;
    item.dataset.level = level.id;
    item.append(sprite(crop), label);
    if (id === 'chester') {
      item.firstElementChild.style.backgroundImage = 'url(generated_images/chester.png)';
      item.firstElementChild.style.backgroundSize = 'contain';
      item.firstElementChild.style.backgroundPosition = 'center';
    }
    tray.append(item);
    items.push(item);
    bindItem(item);

    const target = document.createElement('button');
    if (support) target.dataset.support = support;
    target.className = 'target';
    target.dataset.target = id;
    target.setAttribute('aria-label', 'Colocar ' + label);
    Object.assign(target.style, {
      left: left + '%', top: top + '%', width: width + '%', height: height + '%'
    });
    target.append(sprite(crop));
    if (id === 'chester') {
      target.firstElementChild.style.backgroundImage = 'url(generated_images/chester.png)';
      target.firstElementChild.style.backgroundSize = 'contain';
      target.firstElementChild.style.backgroundPosition = 'center';
    }

    room.append(target);
    targets.push(target);
    if (alternatives[id]) {
      const alternate = target.cloneNode(true);
      const [x, y, base = support] = alternatives[id];
      alternate.dataset.support = base || '';
      alternate.style.left = x + '%';
      alternate.style.top = y + '%';
      alternate.dataset.alternate = 'true';
      room.append(alternate);
      targets.push(alternate);
    }
    const savedTarget = alternatives[id] && restored.includes(id + ':alt')
      ? targets[targets.length - 1] : restored.includes(id) ? target : null;
    if (id === 'chester') markPlaced(item, target);
    else if (savedTarget && available(savedTarget)) markPlaced(item, savedTarget);
  }
  for (const box of boxes) {
    const icon = items.find(item => item.dataset.box === box.dataset.box).firstElementChild.cloneNode();
    if (index) box.append(icon);
    box.onclick = () => {
      if (drag) return;
      openBox = box;
      selected = null;
      render();
      message.textContent = 'Elegí un objeto para colocarlo.';
    };
  }
  render();
  message.textContent = again.hidden ? level.intro : level.ending;
}

function available(target) {
  return !target.dataset.support || items.some(item => item.dataset.item === target.dataset.support && item.disabled);
}

function missingSupport(item) {
  const spots = targets.filter(target => target.dataset.target === item.dataset.item);
  if (!spots.some(available)) return items.find(base => base.dataset.item === spots[0].dataset.support);
}

function markPlaced(item, target) {
  item.disabled = target.disabled = true;
  target.classList.add('done');
}

function saveProgress() {
  const placed = targets.filter(target => target.disabled).map(target =>
    target.dataset.target + (target.dataset.alternate ? ':alt' : ''));
  write(progressKey(level), placed);
  if (placed.length === items.length) unlock(index);
  updateMenu();
}

function placedCount() {
  return items.filter(item => item.disabled).length;
}

function render(showHint = false) {
  const count = placedCount();
  hint.disabled = !selected;
  document.querySelector('#book-clue').hidden = index !== 2 || !items.some(item => item.dataset.item === 'book' && item.disabled);
  hint.setAttribute('aria-pressed', showHint);
  again.hidden = !items.every(item => item.disabled);
  inventory.hidden = !again.hidden;
  room.classList.toggle('complete', !again.hidden);
  advance.hidden = again.hidden;
  solveLevel.hidden = !showSolveButton.checked || !again.hidden;
  advance.textContent = ['Visitar la cafetería', 'Visitar la tienda', 'Volver al inicio'][index];
  for (const box of boxes) {
    const remaining = items.filter(item => item.dataset.box === box.dataset.box && !item.disabled);
    box.querySelector('.count').textContent = remaining.length;
    const locked = count < level.boxes[box.dataset.box][1] && remaining.length === 4;
    box.classList.toggle('locked', locked);
    box.disabled = !remaining.length || locked;
    box.title = locked ? 'Se abre al colocar ' + level.boxes[box.dataset.box][1] + ' objetos' : '';
    box.setAttribute('aria-pressed', box === openBox && !box.disabled);
  }
  for (const item of items) {
    item.hidden = item.disabled || item.dataset.box !== openBox?.dataset.box;
    item.setAttribute('aria-pressed', selected === item);
  }
  const revealAll = showAllHints.checked;
  for (const target of targets) {
    const shouldShow = revealAll || (showHint && available(target) && target.dataset.target === selected?.dataset.item);
    target.hidden = !target.disabled && !shouldShow;
  }
}

hint.addEventListener('click', () => {
  if (!selected || drag) return;
  if (hint.getAttribute('aria-pressed') === 'true') render();
  else practice.request(selected);
});

function select(item) {
  const base = missingSupport(item);
  if (base) {
    selected = null;
    render();
    message.textContent = 'Primero colocá «' + base.textContent + '» de la caja ' + level.boxes[base.dataset.box][0] + '.';
    return;
  }
  selected = item;
  render();
  message.textContent = 'Arrastrá el objeto o tocá su lugar.';
}

function place(target) {
  if (!selected) return;
  if (target?.dataset.target !== selected.dataset.item) {
    message.textContent = selected.dataset.item === 'cookie' ? 'Esa galleta la guardé para mi amiga.'
      : 'Probá en otro lugar.';
    return;
  }
  const locked = [...boxes].filter(box => box.classList.contains('locked'));
  practice.clear(selected);
  markPlaced(selected, target);
  saveProgress();
  selected = null;
  render();
  const newBox = locked.find(box => !box.disabled);
  message.textContent = newBox ? '¡Se abrió la caja de ' + newBox.firstChild.textContent.trim() + '!'
    : items.every(item => item.disabled) ? level.ending
    : openBox.disabled ? '¡Muy bien! Abrí otra caja.' : '¡Muy bien!';
}

// Hidden destinations have no DOM bounds. Use the same room coordinates
// for taps and drags, with extra space around small pieces for fingertips.
function placeAt(x, y) {
  if (!selected) return;
  const rect = room.getBoundingClientRect();
  const target = targets.find(candidate => {
    if (!available(candidate) || candidate.dataset.target !== selected.dataset.item) return false;
    const style = candidate.style;
    const left = rect.left + rect.width * parseFloat(style.left) / 100;
    const top = rect.top + rect.height * parseFloat(style.top) / 100;
    const w = rect.width * parseFloat(style.width) / 100;
    const h = rect.height * parseFloat(style.height) / 100;
    return Math.abs(x - left - w / 2) <= Math.max(22, w / 2 + 14) &&
      Math.abs(y - top - h / 2) <= Math.max(22, h / 2 + 14);
  });
  place(target);
}

room.addEventListener('click', event => {
  if (drag) return;
  if (!selected && index === 2) {
    const book = room.querySelector('[data-target="book"].done');
    if (book) {
      const rect = book.getBoundingClientRect();
      if (event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom) showBook();
    }
  }
  if (!selected) return;
  const target = event.target.closest('.target');
  if (target && !target.disabled) place(target);
  else placeAt(event.clientX, event.clientY);
});

function cancel(event) {
  if (!drag || (event.type !== 'blur' && event.pointerId !== drag.id)) return;
  drag.ghost.remove();
  drag = null;
  selected = null;
  render();
  message.textContent = 'Elegí un objeto para colocarlo.';
}
window.addEventListener('blur', cancel);

function bindItem(item) {
  const icon = item.firstElementChild;
  item.addEventListener('click', event => {
    if (!drag && event.detail === 0) select(item);
  });
  item.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    select(item);
    if (!selected) return;
    item.setPointerCapture(event.pointerId);
    const ghost = icon.cloneNode();
    ghost.classList.add('ghost');
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost };
  });
  item.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const { ghost, x, y } = drag;
    if (!ghost.isConnected) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < 6) return;
      document.body.append(ghost);
    }
    ghost.style.left = event.clientX + 'px';
    ghost.style.top = event.clientY + 'px';
  });
  item.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const moved = drag.ghost.isConnected;
    drag.ghost.remove();
    drag = null;
    if (!moved && item.contains(document.elementFromPoint(event.clientX, event.clientY))) return;
    placeAt(event.clientX, event.clientY);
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

const homeScreen = document.querySelector('#home');
const gameScreen = document.querySelector('#game');
const still = document.querySelector('#still');
const secretPractice = document.querySelector('#secret-practice');
const kikiSecret = document.querySelector('.hero');
const unlockAll = document.querySelector('#unlock-all');
const showAllHints = document.querySelector('#show-all-hints');
const hideSecret = document.querySelector('#hide-secret');
const showSolveButton = document.querySelector('#show-solve-button');
let kikiPresses = 0;

document.querySelectorAll('[data-page]').forEach(button => {
  button.addEventListener('click', () => {
    const page = button.dataset.page;
    if (drag) cancel({ type: 'blur' });
    if (page === 'game') {
      const i = Number(button.dataset.level ?? read('kiki.last', unlocked));
      loadLevel(i <= unlocked && levels[i] ? i : unlocked);
    }
    gameScreen.hidden = page !== 'game';
    homeScreen.hidden = !gameScreen.hidden;
    homeScreen.querySelectorAll('.menu').forEach(panel => {
      panel.hidden = panel.id !== page;
    });
    document.getElementById(page).querySelector('button').focus();
    window.scrollTo(0, 0);
  });
});

still.addEventListener('change', () => {
  document.body.classList.toggle('still', still.checked);
});
kikiSecret.addEventListener('click', () => {
  if (!homeScreen.querySelector('#settings').hidden) {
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
unlockAll.addEventListener('change', () => {
  write('kiki.testing.unlockAll', unlockAll.checked);
  if (unlockAll.checked) {
    unlocked = levels.length - 1;
  } else {
    unlocked = levels.reduce((highest, data, i) =>
      saved(data).length === data.pieces.length ? Math.max(highest, Math.min(i + 1, levels.length - 1)) : highest, 0);
  }
  write('kiki.unlocked', unlocked);
  updateMenu();
});
showAllHints.addEventListener('change', () => {
  write('kiki.testing.showAllHints', showAllHints.checked);
  render();
});
hideSecret.addEventListener('click', () => {
  secretPractice.hidden = true;
  kikiPresses = 0;
});
showSolveButton.addEventListener('change', () => {
  write('kiki.testing.showSolveButton', showSolveButton.checked);
  render();
});
again.addEventListener('click', () => {
  items.forEach(practice.clear);
  for (const target of targets) {
    target.disabled = false;
    target.classList.remove('done');
  }
  items.forEach(item => { item.disabled = false; });
  saveProgress();
  openBox = null;
  message.textContent = level.intro;
  render();
});

advance.onclick = () => {
  if (index === levels.length - 1) document.querySelector('#game [data-page]').click();
  else loadLevel(index + 1);
  window.scrollTo(0, 0);
};
solveLevel.addEventListener('click', () => {
  write(progressKey(level), level.pieces.map(piece => piece[0]));
  unlock(index);
  updateMenu();
  loadLevel(index);
});

function showBook() {
  message.textContent = 'De izquierda a derecha: luna, sol y nube. Guardá la estrella antes de tapar el frasco.';
}
document.querySelector('#book-clue').onclick = showBook;
