// One example per tense in each round. The first choice is the answer.
const practice = (() => {
  const groups = [
    ['Usamos el presente simple para las rutinas.', [
      ['Kiki ___ her bed every morning.', 'makes', 'make', 'making'],
      ['We usually ___ tea after school.', 'drink', 'drinks', 'drinking'],
      ['Every Sunday, my sister ___ her plants.', 'waters', 'water', 'watering'],
      ['My cats always ___ on the rug.', 'sleep', 'sleeps', 'sleeping']
    ]],
    ['El pasado simple indica una acción terminada.', [
      ['Yesterday I ___ a new lamp.', 'bought', 'buy', 'will buy'],
      ['Last night Kiki ___ a letter.', 'wrote', 'writes', 'has written'],
      ['We ___ the room last Saturday.', 'painted', 'paint', 'will paint'],
      ['Two days ago, she ___ her slippers.', 'found', 'finds', 'has found']
    ]],
    ['El presente continuo describe lo que pasa ahora.', [
      ['Look! The cat ___ with a ribbon right now.', 'is playing', 'played', 'was playing'],
      ['Right now, we ___ the furniture.', 'are moving', 'moved', 'were moving'],
      ['Listen! Kiki ___ a song right now.', 'is singing', 'sang', 'was singing'],
      ['Right now, I ___ a pillow.', 'am sewing', 'sewed', 'was sewing']
    ]],
    ['El pasado continuo describe lo que estaba pasando en ese momento.', [
      ['I ___ a book when the lights went out.', 'was reading', 'am reading', 'will read'],
      ['We ___ dinner when the phone rang.', 'were cooking', 'are cooking', 'will cook'],
      ['Kiki ___ when the alarm rang.', 'was sleeping', 'is sleeping', 'will sleep'],
      ['At noon yesterday, they ___ the shelves.', 'were cleaning', 'are cleaning', 'will clean']
    ]],
    ['Usamos will y el verbo en su forma base para hablar del futuro.', [
      ['Tomorrow I ___ a new rug.', 'will choose', 'chose', 'have chosen'],
      ['Next week we ___ the café.', 'will visit', 'visited', 'have visited'],
      ['Kiki ___ the flowers tomorrow morning.', 'will arrange', 'arranged', 'has arranged'],
      ['Next month they ___ a tree.', 'will plant', 'planted', 'have planted']
    ]]
  ];

  const themed = {
    jardin: [
      ['Chester usually ___ in the garden.', 'plays', 'play', 'playing'],
      ['Yesterday Kiki ___ the roses.', 'watered', 'waters', 'will water'],
      ['Look! The butterflies ___ around the flowers.', 'are flying', 'flew', 'were flying'],
      ['We ___ a picnic when Chester arrived.', 'were preparing', 'are preparing', 'will prepare'],
      ['Tomorrow I ___ new seeds.', 'will plant', 'planted', 'have planted']
    ],
    cafe: [
      ['Kiki usually ___ the café at eight.', 'opens', 'open', 'opening'],
      ['Yesterday we ___ a strawberry cake.', 'made', 'make', 'will make'],
      ['Look! The milk ___ right now.', 'is bubbling', 'bubbled', 'was bubbling'],
      ['I ___ tea when the bell rang.', 'was pouring', 'am pouring', 'will pour'],
      ['Tomorrow my friend ___ the café.', 'will visit', 'visited', 'has visited']
    ],
    pociones: [
      ['The moon jar ___ every night.', 'glows', 'glow', 'glowing'],
      ['Last night Kiki ___ a golden key.', 'found', 'finds', 'will find'],
      ['Look! The stars ___ right now.', 'are shining', 'were shining', 'shone'],
      ['We ___ the shelves when the light went out.', 'were cleaning', 'are cleaning', 'will clean'],
      ['Tomorrow I ___ the glass jar.', 'will open', 'opened', 'have opened']
    ],
    biblioteca: [
      ['Kiki usually ___ in the cloud library.', 'reads', 'read', 'reading'],
      ['Yesterday she ___ an old star map.', 'found', 'finds', 'will find'],
      ['Look! Chester ___ on the rug right now.', 'is resting', 'rested', 'was resting'],
      ['I ___ cocoa when the wind started to blow.', 'was drinking', 'am drinking', 'will drink'],
      ['Tomorrow we ___ a new story together.', 'will read', 'read', 'have read']
    ],
    lago: [
      ['The fireflies always ___ near the water.', 'glow', 'glows', 'glowing'],
      ['Last night we ___ tea by the fireplace.', 'drank', 'drink', 'will drink'],
      ['Look! The lilies ___ on the lake right now.', 'are floating', 'floated', 'were floating'],
      ['Kiki ___ the lanterns when the stars appeared.', 'was lighting', 'is lighting', 'will light'],
      ['Tomorrow my friend ___ the wooden dock.', 'will visit', 'visited', 'has visited']
    ],
    panaderia: [
      ['The baker usually ___ warm bread at dawn.', 'bakes', 'bake', 'baking'],
      ['Yesterday we ___ sweet croissants.', 'made', 'make', 'will make'],
      ['Look! The dough ___ right now.', 'is rising', 'rose', 'was rising'],
      ['Kiki ___ the cake when the bell rang.', 'was frosting', 'is frosting', 'will frost'],
      ['Tomorrow I ___ a jar of honey.', 'will buy', 'bought', 'have bought']
    ],
    invernadero: [
      ['The greenhouse always ___ warm at night.', 'stays', 'stay', 'staying'],
      ['Last night we ___ the little sprout.', 'watered', 'waters', 'will water'],
      ['Look! The moon flower ___ right now.', 'is blooming', 'bloomed', 'was blooming'],
      ['I ___ the plants when the stars came out.', 'was misting', 'am misting', 'will mist'],
      ['Tomorrow Kiki ___ new glass chimes.', 'will hang', 'hung', 'has hung']
    ],
    estudio: [
      ['Kiki usually ___ in the attic studio.', 'paints', 'paint', 'painting'],
      ['Yesterday she ___ a pastel night sky.', 'drew', 'draws', 'will draw'],
      ['Look! The brushes ___ in the jar right now.', 'are soaking', 'soaked', 'were soaking'],
      ['I ___ the canvas when the sun began to set.', 'was mixing', 'am mixing', 'will mix'],
      ['Tomorrow we ___ our finished painting.', 'will frame', 'framed', 'have framed']
    ],
    musica: [
      ['The music box always ___ softly.', 'plays', 'play', 'playing'],
      ['Last night we ___ a lovely duet.', 'sang', 'sing', 'will sing'],
      ['Look! Kiki ___ the piano right now.', 'is tuning', 'tuned', 'was tuning'],
      ['We ___ the violin when our friends arrived.', 'were practicing', 'are practicing', 'will practice'],
      ['Tomorrow the concert ___ at dusk.', 'will start', 'started', 'has started']
    ],
    costura: [
      ['Kiki usually ___ ribbons by color.', 'sorts', 'sort', 'sorting'],
      ['Yesterday she ___ a starry cape.', 'sewed', 'sews', 'will sew'],
      ['Look! The golden thread ___ right now.', 'is shining', 'shone', 'was shining'],
      ['We ___ the fabric when Chester walked in.', 'were cutting', 'are cutting', 'will cut'],
      ['Tomorrow I ___ a pink bow to the cape.', 'will add', 'added', 'have added']
    ],
    tren: [
      ['The night train always ___ at dusk.', 'leaves', 'leave', 'leaving'],
      ['Last night we ___ shooting stars from the window.', 'saw', 'see', 'will see'],
      ['Look! The express ___ through the mountains right now.', 'is gliding', 'glided', 'was gliding'],
      ['Kiki ___ hot cocoa when the whistle blew.', 'was sipping', 'is sipping', 'will sip'],
      ['Tomorrow we ___ at the observatory.', 'will arrive', 'arrived', 'have arrived']
    ]
  };

  const dialog = document.querySelector('#quiz');
  const toggle = document.querySelector('#practice');
  const answers = document.querySelector('#answers');
  const feedback = document.querySelector('#feedback');
  const next = document.querySelector('#next');
  const rounds = new Map();
  const key = 'kiki.practice';
  let active;
  try { toggle.checked = localStorage.getItem(key) !== 'off'; } catch {}
  toggle.onchange = () => {
    try { localStorage.setItem(key, toggle.checked ? 'on' : 'off'); } catch {}
    if (!toggle.checked) reset();
  };

  function shuffled(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function question(round) {
    const [rule, [prompt, correct, ...others]] = round.questions[round.index];
    document.querySelector('#quiz-title').textContent = '✦ Pregunta ' + (round.index + 1) + ' de 5';
    document.querySelector('#sentence').textContent = prompt;
    feedback.textContent = '';
    next.hidden = true;
    answers.replaceChildren();
    for (const choice of shuffled([correct, ...others])) {
      const button = document.createElement('button');
      button.textContent = choice;
      button.onclick = () => {
        for (const option of answers.children) {
          option.disabled = true;
          if (option.textContent === correct) option.className = 'correct';
        }
        if (choice !== correct) {
          round.errors++;
          button.className = 'incorrect';
        }
        feedback.textContent = (choice === correct ? '¡Muy bien! ' : 'La respuesta es «' + correct + '». ') + rule;
        round.index++;
        if (round.index === 5) {
          dialog.close();
          round.ready = Date.now() + (round.errors ? 30000 : 0);
          round.correction = feedback.textContent;
          reveal(round);
        } else {
          next.hidden = false;
          next.focus();
        }
      };
      answers.append(button);
    }
    answers.firstElementChild.focus();
  }

  function reveal(round) {
    clearTimeout(round.timer);
    const remaining = Math.ceil((round.ready - Date.now()) / 1000);
    if (remaining > 0) round.timer = setTimeout(() => reveal(round), 1000);
    if (selected !== round.item || drag) return;
    if (remaining > 0) {
      message.textContent = round.correction + ' Pista en ' + remaining + ' s.';
    } else {
      render(true);
      message.textContent = round.errors ? '¡Pista disponible!' : '¡5 de 5! ' + round.correction;
    }
  }

  function request(item) {
    if (!toggle.checked) return render(true);
    const key = item.dataset.level + '/' + item.dataset.item;
    if (!rounds.has(key)) {
      const topic = themed[item.dataset.level];
      const questions = shuffled(groups.map(([rule, examples], i) =>
        [rule, topic && Math.random() < .5 ? topic[i] : shuffled(examples)[0]]));
      rounds.set(key, { item, questions, index: 0, errors: 0 });
    }
    active = rounds.get(key);
    active.item = item;
    if (active.ready) return reveal(active);
    dialog.showModal();
    question(active);
  }

  next.onclick = () => question(active);
  document.querySelector('#close-quiz').onclick = () => dialog.close();
  function clear(item) {
    const key = item.dataset.level + '/' + item.dataset.item;
    clearTimeout(rounds.get(key)?.timer);
    rounds.delete(key);
  }
  function reset() {
    for (const round of rounds.values()) clearTimeout(round.timer);
    rounds.clear();
  }
  return { request, clear, reset };
})();
