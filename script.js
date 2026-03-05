// ═══════════════════════════════════════════════════
//  CASA FELIZ – script.js  v3.0
//  Para niños de INICIAL (pre-lectores)
//  La VOZ narra TODO: pantallas, preguntas, opciones,
//  feedback, resultado. Los niños solo tocan emojis.
// ═══════════════════════════════════════════════════

// ═══════════════════════════════════════════════════
//  MOTOR DE VOZ
// ═══════════════════════════════════════════════════
const Voice = {
  enabled: true,
  synth: window.speechSynthesis,
  voice: null,
  currentUtt: null,

  init() {
    const pick = () => {
      const all = this.synth.getVoices();
      // Priorizar voces femeninas en español (suenan más amables para niños)
      const priority = ['es-MX','es-US','es-419','es-ES','es'];
      for (const lang of priority) {
        // Preferir voz femenina
        const female = all.find(v => v.lang.startsWith(lang) &&
          /female|mujer|woman|monica|paulina|milena|lucia|elena/i.test(v.name));
        if (female) { this.voice = female; return; }
        const any = all.find(v => v.lang.startsWith(lang));
        if (any) { this.voice = any; return; }
      }
      if (all.length) this.voice = all[0];
    };
    pick();
    if (this.synth.onvoiceschanged !== undefined)
      this.synth.onvoiceschanged = pick;
  },

  // Hablar un texto. Devuelve la utterance.
  speak(text, opts = {}) {
    if (!this.enabled || !text) return null;
    this.stop();
    const u = new SpeechSynthesisUtterance(text);
    u.lang   = 'es-MX';
    u.rate   = opts.rate   ?? 0.82;   // lento = más claro para niños
    u.pitch  = opts.pitch  ?? 1.4;    // agudo = amigable
    u.volume = opts.volume ?? 1;
    if (this.voice) u.voice = this.voice;
    if (opts.onend)   u.onend   = opts.onend;
    if (opts.onstart) u.onstart = opts.onstart;
    this.currentUtt = u;
    this.synth.speak(u);
    return u;
  },

  // Encadenar varias frases en secuencia
  chain(phrases, opts = {}) {
    if (!this.enabled || !phrases.length) {
      if (opts.onDone) opts.onDone();
      return;
    }
    const [first, ...rest] = phrases;
    this.speak(first, {
      ...opts,
      onend: () => {
        if (rest.length) this.chain(rest, opts);
        else if (opts.onDone) opts.onDone();
      }
    });
  },

  stop() { this.synth.cancel(); },

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stop();
    return this.enabled;
  }
};

Voice.init();

// ═══════════════════════════════════════════════════
//  FRASES COMPLETAS DE VOZ  (toda la narración)
// ═══════════════════════════════════════════════════
const V = {
  // INICIO
  welcome: [
    '¡Hola, hola! ¡Bienvenido a Casa Feliz!',
    'Soy Luisito y esta es mi amiga Sofía.',
    '¡Vamos a aprender juntos los quehaceres del hogar!',
    'Toca el botón grande para comenzar.'
  ],

  // SELECCIÓN HABITACIÓN
  chooseRoom: '¿En qué habitación quieres ayudar hoy? ¡Toca una!',
  rooms: {
    cocina:  '¡La cocina! ¡Aquí cocinamos y lavamos los platos!',
    sala:    '¡La sala! ¡Aquí vemos tele y jugamos con los juguetes!',
    cuarto:  '¡El cuarto! ¡Aquí dormimos y guardamos nuestra ropa!',
    jardin:  '¡El jardín! ¡Aquí cuidamos las plantas y las flores!',
  },

  // INICIO DE NIVEL
  levelStart: {
    cocina:  '¡Vamos a la cocina! Escucha bien y toca la respuesta correcta.',
    sala:    '¡Vamos a la sala! Escucha bien y toca la respuesta correcta.',
    cuarto:  '¡Vamos al cuarto! Escucha bien y toca la respuesta correcta.',
    jardin:  '¡Vamos al jardín! Escucha bien y toca la respuesta correcta.',
  },

  // INSTRUCCIÓN ANTES DE CADA PREGUNTA
  listen: '¡Escucha la pregunta!',

  // OPCIONES — voz de cada opción al tocarla
  // Se generan dinámicamente al hover/focus en cada botón

  // CORRECTO
  correct: [
    '¡Muy bien! ¡Eso es correcto! ¡Eres muy listo!',
    '¡Excelente! ¡Lo lograste! ¡Eres increíble!',
    '¡Fantástico! ¡Esa era la respuesta! ¡Bravo!',
    '¡Correcto! ¡Eres una superestrella! ¡Bien hecho!',
    '¡Así es! ¡Qué listo eres! ¡Estoy muy orgulloso de ti!',
  ],

  // INCORRECTO
  wrong: [
    '¡Casi! Esa no era, pero no te rindas. ¡Tú puedes!',
    '¡Ups! No era esa. ¡La próxima vez lo harás mejor!',
    '¡Ánimo! Todos aprendemos poco a poco. ¡Sigue intentando!',
  ],

  // RESULTADO FINAL
  result: {
    perfect:  '¡PERFECTO! ¡Tres estrellas! ¡Conseguiste todo! ¡Eres el campeón de la casa!',
    great:    '¡Muy bien! ¡Dos estrellas! Lo hiciste genial. ¡Sigue practicando!',
    tryAgain: '¡Una estrella! ¡Buen intento! Con un poco más de práctica lo lograrás.',
  },

  // BOTONES RESULTADO
  retry:  '¿Quieres intentarlo otra vez? ¡Toca el botón girar!',
  levels: '¿Quieres elegir otra habitación? ¡Toca la casita!',

  // BOTÓN REPETIR PREGUNTA
  tapToHear: '¡Toca el altavoz para escuchar la pregunta otra vez!',

  // VOZ APAGADA / ENCENDIDA
  voiceOn:  '¡Voz encendida! ¡Hola!',
  voiceOff: 'Voz apagada.',

  // VOLVER
  goBack: '¡Volvemos al inicio!',
};

function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ═══════════════════════════════════════════════════
//  BASE DE DATOS DE PREGUNTAS
//  Cada opción tiene:  emoji + label (para voz) + voiceLabel (lo que se lee)
// ═══════════════════════════════════════════════════
const LEVELS = {
  cocina: {
    char: '👩‍🍳', color: '#FF6B6B',
    questions: [
      {
        text: '¿Qué hacemos con los platos sucios después de comer?',
        voice: '¡Mira los platos sucios! ¿Qué debemos hacer con ellos?',
        correct: { emoji:'🍽️', label:'Lavarlos',        voice:'¡Lavar los platos!' },
        wrong: [
          { emoji:'🎮', label:'Videojuegos',   voice:'¡Jugar videojuegos!' },
          { emoji:'🛌', label:'Dormir',         voice:'¡Ir a dormir!' },
          { emoji:'📺', label:'Ver televisión', voice:'¡Ver la televisión!' },
        ],
        factVoice: '¡Muy bien! Lavamos los platos para que la cocina esté limpia y sin gérmenes.'
      },
      {
        text: 'La basura está llena. ¿Qué debemos hacer?',
        voice: '¡La basura está muy llena y huele mal! ¿Qué hacemos?',
        correct: { emoji:'🗑️', label:'Vaciar la basura', voice:'¡Vaciar la basura!' },
        wrong: [
          { emoji:'🎵', label:'Cantar',      voice:'¡Ponerse a cantar!' },
          { emoji:'🍕', label:'Comer pizza', voice:'¡Comer pizza!' },
          { emoji:'🧸', label:'Abrazar al osito', voice:'¡Abrazar al osito!' },
        ],
        factVoice: '¡Correcto! Sacamos la basura para que no haya malos olores en la casa.'
      },
      {
        text: 'El piso de la cocina está sucio. ¿Qué herramienta usamos?',
        voice: '¡El piso de la cocina está muy sucio y con migas! ¿Qué herramienta usamos para limpiarlo?',
        correct: { emoji:'🧹', label:'La escoba',       voice:'¡La escoba!' },
        wrong: [
          { emoji:'🎸', label:'La guitarra',  voice:'¡La guitarra eléctrica!' },
          { emoji:'🎃', label:'Una calabaza', voice:'¡Una calabaza!' },
          { emoji:'📚', label:'Un libro',     voice:'¡Un libro!' },
        ],
        factVoice: '¡Eso es! Usamos la escoba para barrer el piso y quitar el polvo y la suciedad.'
      },
      {
        text: '¡La mesa está llena de migajas! ¿Qué hacemos?',
        voice: '¡Ay, la mesa tiene muchas migajas de comida! ¿Qué hacemos para limpiarla?',
        correct: { emoji:'🧽', label:'Limpiar con trapo', voice:'¡Limpiarla con un trapo!' },
        wrong: [
          { emoji:'🎁', label:'Abrir regalos',  voice:'¡Abrir regalos!' },
          { emoji:'🎠', label:'Ir a bailar',     voice:'¡Ponerse a bailar!' },
          { emoji:'🐶', label:'Pasear al perro', voice:'¡Pasear al perrito!' },
        ],
        factVoice: '¡Muy bien! Limpiamos la mesa con un trapo para que esté bonita y limpia después de comer.'
      },
    ]
  },

  sala: {
    char: '🧒', color: '#4DD9D0',
    questions: [
      {
        text: 'Los juguetes están por todo el piso. ¿Qué hacemos?',
        voice: '¡Mira! Los juguetes están tirados por todo el piso de la sala. ¿Qué debemos hacer?',
        correct: { emoji:'🧸', label:'Recoger los juguetes', voice:'¡Recoger y guardar los juguetes!' },
        wrong: [
          { emoji:'🍦', label:'Comer helado',  voice:'¡Comer un helado!' },
          { emoji:'🌙', label:'Ir a dormir',   voice:'¡Ir a dormir!' },
          { emoji:'🚀', label:'Ir al espacio', voice:'¡Ir al espacio!' },
        ],
        factVoice: '¡Genial! Recogemos los juguetes para que nadie se caiga y para cuidarlos mejor.'
      },
      {
        text: 'El sofá tiene mucho polvo. ¿Qué usamos para limpiarlo?',
        voice: '¡El sofá de la sala tiene muchísimo polvo! ¿Qué usamos para limpiarlo?',
        correct: { emoji:'🪣', label:'Un paño húmedo', voice:'¡Un paño húmedo!' },
        wrong: [
          { emoji:'🎂', label:'Un pastel',   voice:'¡Un pastel de cumpleaños!' },
          { emoji:'🦋', label:'Una mariposa', voice:'¡Una mariposa!' },
          { emoji:'🎯', label:'Un dardo',    voice:'¡Un dardo!' },
        ],
        factVoice: '¡Perfecto! Usamos un paño húmedo para limpiar el polvo del sofá y que el aire sea más limpio.'
      },
      {
        text: 'Las almohadas están tiradas en el suelo. ¿Qué hacemos?',
        voice: '¡Las almohadas y cojines de la sala están tirados en el suelo! ¿Qué hacemos con ellos?',
        correct: { emoji:'🛋️', label:'Acomodar las almohadas', voice:'¡Acomodar las almohadas en su lugar!' },
        wrong: [
          { emoji:'🎪', label:'Ir al circo',   voice:'¡Ir al circo!' },
          { emoji:'🎻', label:'Tocar el violín', voice:'¡Tocar el violín!' },
          { emoji:'🍩', label:'Comer una dona', voice:'¡Comer una dona!' },
        ],
        factVoice: '¡Muy bien! Acomodamos las almohadas para que la sala se vea bonita y ordenada.'
      },
      {
        text: 'La pantalla del televisor tiene huellas de dedos. ¿Qué hacemos?',
        voice: '¡La pantalla de la tele tiene muchas huellas de dedos! ¿Qué hacemos para limpiarla?',
        correct: { emoji:'🧴', label:'Limpiar la pantalla', voice:'¡Limpiar la pantalla suavemente!' },
        wrong: [
          { emoji:'🏋️', label:'Levantar pesas', voice:'¡Levantar pesas!' },
          { emoji:'🎤', label:'Cantar',          voice:'¡Ponerse a cantar!' },
          { emoji:'🦄', label:'Montar unicornio', voice:'¡Montar un unicornio!' },
        ],
        factVoice: '¡Excelente! Limpiamos la pantalla con un paño suave para que se vea muy bien.'
      },
    ]
  },

  cuarto: {
    char: '👧', color: '#C77DFF',
    questions: [
      {
        text: 'Cada mañana al levantarnos, ¿qué debemos hacer con la cama?',
        voice: '¡Por las mañanas, cuando nos levantamos, hay que hacer algo con la cama! ¿Qué es?',
        correct: { emoji:'🛏️', label:'Tender la cama', voice:'¡Tender la cama!' },
        wrong: [
          { emoji:'🎿', label:'Ir a esquiar',       voice:'¡Ir a esquiar en la nieve!' },
          { emoji:'🦀', label:'Buscar cangrejos',   voice:'¡Buscar cangrejos en la playa!' },
          { emoji:'🎡', label:'Ir a la feria',       voice:'¡Ir a la feria!' },
        ],
        factVoice: '¡Así es! Tendemos la cama cada mañana. Es el primer quehacer del día y hace el cuarto muy bonito.'
      },
      {
        text: 'La ropa limpia está tirada en el suelo. ¿Qué hacemos?',
        voice: '¡La ropa limpia está toda tirada en el suelo del cuarto! ¿Qué debemos hacer con ella?',
        correct: { emoji:'👕', label:'Doblar y guardar la ropa', voice:'¡Doblar y guardar la ropa!' },
        wrong: [
          { emoji:'🍌', label:'Comer un plátano', voice:'¡Comer un plátano!' },
          { emoji:'🎲', label:'Jugar a los dados', voice:'¡Jugar a los dados!' },
          { emoji:'🌊', label:'Ir a nadar',         voice:'¡Ir a nadar al mar!' },
        ],
        factVoice: '¡Bravo! Doblamos y guardamos la ropa en el cajón para encontrarla fácilmente cada día.'
      },
      {
        text: 'Hay ropa sucia en el cuarto. ¿Dónde la ponemos?',
        voice: '¡Hay ropa sucia en el cuarto! ¿Dónde debemos ponerla?',
        correct: { emoji:'🧺', label:'En la canasta de ropa', voice:'¡En la canasta de ropa sucia!' },
        wrong: [
          { emoji:'🍀', label:'En el jardín',      voice:'¡Tirarla en el jardín!' },
          { emoji:'🎈', label:'Atada a un globo', voice:'¡Atarla a un globo!' },
          { emoji:'🚪', label:'Detrás de la puerta', voice:'¡Esconderla detrás de la puerta!' },
        ],
        factVoice: '¡Perfecto! La ropa sucia va en la canasta para que se pueda lavar más fácil.'
      },
      {
        text: 'Los libros y cuadernos están todos desordenados. ¿Qué hacemos?',
        voice: '¡Los libros y cuadernos están todos revueltos y desordenados! ¿Qué hacemos?',
        correct: { emoji:'📚', label:'Organizar los libros', voice:'¡Organizar los libros en el estante!' },
        wrong: [
          { emoji:'🐟', label:'Ir a pescar',  voice:'¡Ir a pescar al río!' },
          { emoji:'🎭', label:'Hacer teatro', voice:'¡Ponerse a hacer teatro!' },
          { emoji:'🏕️', label:'Ir a acampar', voice:'¡Ir a acampar al bosque!' },
        ],
        factVoice: '¡Muy bien! Organizamos los libros y cuadernos para poder estudiar mejor y encontrar todo fácil.'
      },
    ]
  },

  jardin: {
    char: '🧑‍🌾', color: '#6BCB77',
    questions: [
      {
        text: 'Las plantas del jardín tienen sed. ¿Qué debemos hacer?',
        voice: '¡Mira las plantas del jardín! Se ven tristes porque tienen mucha sed. ¿Qué debemos hacer?',
        correct: { emoji:'💧', label:'Regarlas con agua', voice:'¡Regarlas con agua!' },
        wrong: [
          { emoji:'🎮', label:'Jugar videojuegos', voice:'¡Jugar videojuegos!' },
          { emoji:'🎵', label:'Poner música',      voice:'¡Ponerles música fuerte!' },
          { emoji:'🏈', label:'Jugar al fútbol',   voice:'¡Jugar al fútbol!' },
        ],
        factVoice: '¡Excelente! Las plantas necesitan agua para crecer fuertes y florecer. ¡Tú las cuidas muy bien!'
      },
      {
        text: 'Hay muchas hojas caídas en el jardín. ¿Qué usamos para limpiar?',
        voice: '¡Hay muchísimas hojas caídas por todo el jardín! ¿Qué herramienta usamos para recogerlas?',
        correct: { emoji:'🧹', label:'La escoba o rastrillo', voice:'¡La escoba o el rastrillo!' },
        wrong: [
          { emoji:'🎀', label:'Un listón de colores', voice:'¡Un listón de colores!' },
          { emoji:'🍫', label:'Una barra de chocolate', voice:'¡Una barra de chocolate!' },
          { emoji:'🧩', label:'Un rompecabezas', voice:'¡Un rompecabezas!' },
        ],
        factVoice: '¡Muy bien! Usamos la escoba o el rastrillo para barrer las hojas y tener el jardín ordenado.'
      },
      {
        text: '¡Hay basura tirada en el jardín! ¿Qué debemos hacer?',
        voice: '¡Oh no! Hay basura tirada en el jardín y eso está muy mal. ¿Qué debemos hacer?',
        correct: { emoji:'♻️', label:'Recoger la basura', voice:'¡Recoger la basura y tirarla en su lugar!' },
        wrong: [
          { emoji:'🎠', label:'Ir al carrusel', voice:'¡Ir a montar el carrusel!' },
          { emoji:'🍭', label:'Comer dulce',    voice:'¡Comer un dulce!' },
          { emoji:'🎺', label:'Tocar trompeta', voice:'¡Tocar la trompeta!' },
        ],
        factVoice: '¡Genial! Recogemos la basura para cuidar el jardín, los animales y el medio ambiente.'
      },
      {
        text: '¿Cómo ayudamos a que las flores crezcan bonitas?',
        voice: '¿Sabes cómo ayudamos a que las flores del jardín crezcan grandes y bonitas?',
        correct: { emoji:'🌱', label:'Cuidarlas y regarlas', voice:'¡Cuidarlas, regarlas y darles sol!' },
        wrong: [
          { emoji:'❄️', label:'Ponerles hielo', voice:'¡Ponerles hielo encima!' },
          { emoji:'🔥', label:'Acercarles fuego', voice:'¡Acercarles fuego!' },
          { emoji:'🎃', label:'Ponerles mascaras', voice:'¡Ponerles máscaras de Halloween!' },
        ],
        factVoice: '¡Así es! Las flores necesitan agua, sol y mucho cariño para crecer. ¡Eres un gran jardinero!'
      },
    ]
  }
};

// ═══════════════════════════════════════════════════
//  ESTADO
// ═══════════════════════════════════════════════════
const state = {
  level: null,
  questions: [],
  idx: 0,
  score: 0,
  total: 0,
  answered: false,
  levelStars: { cocina:0, sala:0, cuarto:0, jardin:0 },
};

// ═══════════════════════════════════════════════════
//  PANTALLAS
// ═══════════════════════════════════════════════════
const $id = id => document.getElementById(id);
const screens = {
  start:  $id('screen-start'),
  levels: $id('screen-levels'),
  game:   $id('screen-game'),
  result: $id('screen-result'),
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// ═══════════════════════════════════════════════════
//  NAVEGACIÓN + VOZ DE CADA PANTALLA
// ═══════════════════════════════════════════════════

// --- INICIO ---
$id('btnStart').addEventListener('click', () => {
  Voice.stop();
  showScreen('levels');
  // Personaje guía habla al entrar
  setTimeout(() => {
    $id('guideChar').textContent = '🧒';
    Voice.speak(V.chooseRoom, { pitch:1.4, rate:0.80 });
  }, 300);
});

// --- VOLVER AL INICIO ---
$id('btnBackFromLevels').addEventListener('click', () => {
  Voice.stop();
  showScreen('start');
  setTimeout(() => Voice.speak(V.goBack, { pitch:1.4 }), 300);
});

$id('btnBackFromGame').addEventListener('click', () => {
  Voice.stop();
  updateStarsUI();
  showScreen('levels');
  setTimeout(() => Voice.speak(V.chooseRoom, { pitch:1.4, rate:0.80 }), 300);
});

// --- SELECCIÓN HABITACIÓN ---
document.querySelectorAll('.room-card').forEach(card => {
  card.addEventListener('click', () => {
    const lvl = card.dataset.level;
    // Primero hablar el nombre de la habitación, luego arrancar
    Voice.speak(V.rooms[lvl], { pitch:1.4, rate:0.82,
      onend: () => startLevel(lvl)
    });
    // También arrancar de inmediato para no esperar demasiado
    startLevel(lvl);
  });
});

// --- RESULTADO ---
$id('btnRetry').addEventListener('click', () => {
  Voice.speak(V.retry, { pitch:1.4 });
  setTimeout(() => startLevel(state.level), 600);
});
$id('btnLevels').addEventListener('click', () => {
  Voice.stop();
  updateStarsUI();
  showScreen('levels');
  setTimeout(() => Voice.speak(V.chooseRoom, { pitch:1.4, rate:0.80 }), 300);
});

// --- TOGGLE VOZ ---
const btnVoice = $id('btnVoiceToggle');
btnVoice.addEventListener('click', () => {
  const on = Voice.toggle();
  btnVoice.textContent = on ? '🔊' : '🔇';
  btnVoice.classList.toggle('muted', !on);
  if (on) Voice.speak(V.voiceOn, { pitch:1.5 });
});

// --- REPETIR PREGUNTA ---
$id('btnRepeat').addEventListener('click', () => {
  const q = state.questions[state.idx];
  if (!q) return;
  const btn = $id('btnRepeat');
  btn.classList.add('speaking');
  // Leer pregunta + nombres de todas las opciones
  speakQuestion(q, () => btn.classList.remove('speaking'));
});

// ═══════════════════════════════════════════════════
//  INICIAR NIVEL
// ═══════════════════════════════════════════════════
function startLevel(lvlKey) {
  state.level     = lvlKey;
  state.questions = shuffle([...LEVELS[lvlKey].questions]);
  state.idx       = 0;
  state.score     = 0;
  state.total     = state.questions.length;
  state.answered  = false;

  $id('gameHeader').style.borderBottom = `4px solid ${LEVELS[lvlKey].color}`;
  showScreen('game');
  renderQuestion();
}

// ═══════════════════════════════════════════════════
//  RENDER PREGUNTA
// ═══════════════════════════════════════════════════
function renderQuestion() {
  const lvl = LEVELS[state.level];
  const q   = state.questions[state.idx];
  state.answered = false;

  // Personaje
  $id('qChar').textContent = lvl.char;

  // Texto (visible para quien sí puede leer o para referencia)
  $id('qText').textContent = q.text;

  // Progreso
  $id('progressBar').style.width = (state.idx / state.total * 100) + '%';
  $id('scoreNum').textContent = state.score;

  // Construir opciones
  const pool = shuffle([...q.wrong]).slice(0, 3);
  const all  = shuffle([q.correct, ...pool]);

  const grid = $id('optsGrid');
  grid.innerHTML = '';
  all.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerHTML = `
      <span class="opt-emoji">${opt.emoji}</span>
      <span class="opt-label">${opt.label}</span>
    `;
    // Al PASAR EL DEDO / hover → leer el nombre de la opción
    btn.addEventListener('mouseenter', () => Voice.speak(opt.voice, { pitch:1.45, rate:0.85 }));
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault(); // evitar doble disparo
      Voice.speak(opt.voice, { pitch:1.45, rate:0.85 });
      setTimeout(() => handleAnswer(btn, opt, q), 450); // pequeña pausa para que oigan
    }, { passive:false });
    btn.addEventListener('click', () => handleAnswer(btn, opt, q));
    grid.appendChild(btn);
  });

  // Ocultar feedback
  $id('fbOverlay').classList.remove('show');

  // VOZ: narrar la pregunta + todas las opciones
  setTimeout(() => speakQuestion(q), 500);
}

// Narrar pregunta y luego listar las opciones disponibles
function speakQuestion(q, onDone) {
  const lvl = LEVELS[state.level];
  const wrongPool = Array.from(document.querySelectorAll('.opt-btn'))
    .map(b => b.querySelector('.opt-label').textContent);

  // Obtenemos los labels de voz de las opciones renderizadas
  const optVoices = Array.from(document.querySelectorAll('.opt-btn'))
    .map(b => {
      const label = b.querySelector('.opt-label').textContent;
      // Buscar en correct + wrong del nivel actual por label
      const allOpts = [q.correct, ...q.wrong];
      const found = allOpts.find(o => o.label === label);
      return found ? found.voice : label;
    });

  const phrases = [
    q.voice,                          // pregunta narrada
    'Las opciones son:',
    ...optVoices,                     // cada opción
    '¿Cuál es la correcta? ¡Toca!'    // llamada a la acción
  ];

  const btn = $id('btnRepeat');
  btn.classList.add('speaking');
  Voice.chain(phrases, {
    pitch: 1.3, rate: 0.80,
    onDone: () => {
      btn.classList.remove('speaking');
      if (onDone) onDone();
    }
  });
}

// ═══════════════════════════════════════════════════
//  RESPUESTA
// ═══════════════════════════════════════════════════
function handleAnswer(btn, opt, q) {
  if (state.answered) return;
  state.answered = true;

  const ok = opt.label === q.correct.label;

  if (ok) {
    btn.classList.add('correct');
    state.score++;
    playCorrect();
    showFeedback(true, q);
  } else {
    btn.classList.add('wrong');
    document.querySelectorAll('.opt-btn').forEach(b => {
      if (b.querySelector('.opt-label').textContent === q.correct.label)
        b.classList.add('correct');
    });
    playWrong();
    showFeedback(false, q);
  }
  $id('scoreNum').textContent = state.score;
}

// ═══════════════════════════════════════════════════
//  SONIDOS
// ═══════════════════════════════════════════════════
function playCorrect() {
  try {
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    [523,659,784,1047].forEach((f,i) => {
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.connect(g);g.connect(ctx.destination);
      o.frequency.value=f;o.type='sine';
      g.gain.setValueAtTime(.3,ctx.currentTime+i*.1);
      g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+i*.1+.28);
      o.start(ctx.currentTime+i*.1);o.stop(ctx.currentTime+i*.1+.32);
    });
  }catch(e){}
}
function playWrong() {
  try {
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.connect(g);g.connect(ctx.destination);
    o.type='sawtooth';
    o.frequency.setValueAtTime(280,ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(80,ctx.currentTime+.45);
    g.gain.setValueAtTime(.3,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.45);
    o.start(ctx.currentTime);o.stop(ctx.currentTime+.5);
  }catch(e){}
}

// ═══════════════════════════════════════════════════
//  FEEDBACK (voz completa del resultado de la pregunta)
// ═══════════════════════════════════════════════════
function showFeedback(ok, q) {
  const box    = $id('fbBox');
  const icon   = $id('fbIcon');
  const msg    = $id('fbMsg');
  const factEl = $id('fbFact');

  box.classList.remove('ok','no');

  if (ok) {
    box.classList.add('ok');
    icon.textContent = rnd(['🎉','⭐','🌟','🏆','🥳','🎊','🌈']);
    const phrase = rnd(V.correct);
    msg.textContent  = phrase;
    msg.style.color  = '#27ae60';
    factEl.textContent = q.factVoice;
    // Voz: frase de acierto + dato educativo
    setTimeout(() => Voice.chain([phrase, q.factVoice], { pitch:1.35, rate:0.82 }), 200);
  } else {
    box.classList.add('no');
    icon.textContent = rnd(['💪','😅','🤔','👀','🌈','🐣']);
    const phrase = rnd(V.wrong);
    msg.textContent  = phrase;
    msg.style.color  = '#e74c3c';
    factEl.textContent = q.factVoice;
    // Voz: frase de aliento + dato
    setTimeout(() => {
      const correctName = q.correct.voice;
      Voice.chain([phrase, 'La respuesta correcta era: ' + correctName, q.factVoice],
        { pitch:1.3, rate:0.82 });
    }, 200);
  }

  $id('fbOverlay').classList.add('show');
}

// Botón SIGUIENTE
$id('btnNext').addEventListener('click', () => {
  Voice.stop();
  state.idx++;
  if (state.idx >= state.total) endLevel();
  else renderQuestion();
});

// ═══════════════════════════════════════════════════
//  FIN DE NIVEL
// ═══════════════════════════════════════════════════
function endLevel() {
  const pct = state.score / state.total;
  let stars, emoji, voiceMsg;

  if (pct === 1) {
    stars='⭐⭐⭐'; emoji='🏆';
    voiceMsg = V.result.perfect;
    state.levelStars[state.level] = 3;
    launchConfetti(90);
  } else if (pct >= 0.5) {
    stars='⭐⭐☆'; emoji='🎉';
    voiceMsg = V.result.great;
    state.levelStars[state.level] = Math.max(state.levelStars[state.level], 2);
    launchConfetti(35);
  } else {
    stars='⭐☆☆'; emoji='💪';
    voiceMsg = V.result.tryAgain;
    state.levelStars[state.level] = Math.max(state.levelStars[state.level], 1);
  }

  $id('resEmoji').textContent = emoji;
  $id('resStars').textContent = stars;
  $id('resScore').textContent = state.score;
  $id('resScore').nextElementSibling.textContent = '/ ' + state.total;

  updateStarsUI();
  showScreen('result');

  // Hablar el resultado + instrucciones de los botones
  setTimeout(() => {
    Voice.chain([voiceMsg, V.retry], { pitch:1.35, rate:0.82 });
  }, 600);
}

// ═══════════════════════════════════════════════════
//  ESTRELLAS
// ═══════════════════════════════════════════════════
function updateStarsUI() {
  const map = {0:'☆☆☆',1:'⭐☆☆',2:'⭐⭐☆',3:'⭐⭐⭐'};
  Object.keys(state.levelStars).forEach(k => {
    const el = $id('stars-'+k);
    if (el) el.textContent = map[state.levelStars[k]];
  });
}

// ═══════════════════════════════════════════════════
//  CONFETTI
// ═══════════════════════════════════════════════════
function launchConfetti(n=60) {
  const box = $id('confettiBox');
  box.innerHTML = '';
  const colors = ['#FFD93D','#FF6B6B','#6BCB77','#4DD9D0','#C77DFF','#4D96FF','#FF9A3C','#FF6EB4','#AAEE55'];
  for (let i=0;i<n;i++) {
    const p=document.createElement('div');
    p.className='cp';
    const s=Math.random()*15+6;
    p.style.cssText=`
      left:${Math.random()*100}%;
      background:${colors[~~(Math.random()*colors.length)]};
      width:${s}px;height:${s*(Math.random()>.5?1:2.2)}px;
      border-radius:${Math.random()>.5?'50%':'3px'};
      animation-duration:${Math.random()*2.5+2}s;
      animation-delay:${Math.random()*2}s;
    `;
    box.appendChild(p);
  }
}

// ═══════════════════════════════════════════════════
//  UTILS
// ═══════════════════════════════════════════════════
function shuffle(a) {
  for (let i=a.length-1;i>0;i--) {
    const j=~~(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

// ═══════════════════════════════════════════════════
//  ARRANQUE — voz de bienvenida automática
// ═══════════════════════════════════════════════════
updateStarsUI();

// Esperar a que el navegador tenga voces listas
window.addEventListener('load', () => {
  setTimeout(() => {
    Voice.chain(V.welcome, { pitch:1.35, rate:0.80 });
  }, 900);
});