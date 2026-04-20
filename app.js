// ==========================================
// DATA & STATE
// ==========================================

const GAME_DATA = [
  {
    scenario: "En una fiesta",
    question: "Un compañero te ofrece una pastilla que no conoces y te dice: 'Es nueva y súper segura, pruébala'. ¿Qué respondes?",
    options: [
      { text: "Bueno, si es nueva y tú la pruebas, yo también.", isCorrect: false, explanation: "¡Cuidado! No todo lo 'nuevo' es seguro. Evita la curiosidad sin información." },
      { text: "No me interesa, gracias. Prefiero informarme primero.", isCorrect: true, explanation: "¡Excelente! Siempre infórmate y cuestiona. Aprender a decir 'NO' claramente es tu mejor defensa." },
      { text: "Me la guardo para más tarde a ver qué pasa.", isCorrect: false, explanation: "Incluso aceptarla es un riesgo. Debes dar una respuesta clara: 'No me interesa'." }
    ]
  },
  {
    scenario: "Presión de grupo",
    question: "Tus amigos insisten en que fumes con ellos para 'encajar' mejor en el grupo. ¿Qué haces?",
    options: [
      { text: "Fumo un poco solo para que me dejen en paz.", isCorrect: false, explanation: "Ceder a la presión social no resuelve el problema a largo plazo." },
      { text: "Me alejo y busco un entorno donde respeten mis decisiones.", isCorrect: true, explanation: "¡Muy bien! Rodéate de entornos saludables y amistades que respeten tus límites." },
      { text: "Me quedo ahí aguantando el humo aunque me incomode.", isCorrect: false, explanation: "Debes priorizar tu bienestar y alejarte de entornos que no son saludables para ti." }
    ]
  },
  {
    scenario: "Manejo del estrés",
    question: "Tuviste una semana muy pesada en el trabajo y te sientes abrumado. ¿Cuál es la mejor forma de manejarlo?",
    options: [
      { text: "Hacer deporte, descansar bien o dedicar tiempo a un hobby.", isCorrect: true, explanation: "¡Perfecto! Cuidar tu salud mental manejando el estrés de forma natural es vital." },
      { text: "Tomar calmantes sin receta médica para dormir más rápido.", isCorrect: false, explanation: "¡Peligro! Automedicarse puede generar dependencia. El autocuidado natural es prevención." },
      { text: "Ignorar el estrés y seguir trabajando sin parar.", isCorrect: false, explanation: "Ignorar el estrés afecta tu salud mental y física a largo plazo." }
    ]
  },
  {
    scenario: "Dudas sobre tu salud",
    question: "Últimamente te has sentido muy ansioso y con dolores de cabeza frecuentes. ¿Qué deberías hacer?",
    options: [
      { text: "Buscar en internet y tomar lo que recomiendan ahí.", isCorrect: false, explanation: "La información en internet no reemplaza un diagnóstico médico." },
      { text: "Esperar a que se pase solo, seguro no es nada.", isCorrect: false, explanation: "Ignorar los síntomas puede hacer que el problema empeore." },
      { text: "Realizar un chequeo médico y buscar ayuda profesional.", isCorrect: true, explanation: "¡Correcto! Detectar a tiempo cualquier afectación mediante chequeos es la mejor prevención." }
    ]
  },
  {
    scenario: "Ayudando a un amigo",
    question: "Notas que un compañero de trabajo está consumiendo sustancias para rendir más. ¿Cómo actúas?",
    options: [
      { text: "No digo nada, es su vida y su problema.", isCorrect: false, explanation: "El silencio no ayuda. Hablar a tiempo puede salvar vidas." },
      { text: "Le sugiero buscar ayuda profesional e informo a salud ocupacional.", isCorrect: true, explanation: "¡Gran decisión! Hablar a tiempo y buscar ayuda salva vidas y promueve un entorno seguro." },
      { text: "Le pido que me comparta para ver si yo también rindo más.", isCorrect: false, explanation: "¡Pésima idea! Estarías arriesgando tu propia salud y apoyando su consumo." }
    ]
  }
];

let state = {
  playerName: "",
  currentQuestionIndex: 0,
  score: 0,
  lives: 3,
  streak: 0,
  maxStreak: 0,
  correctAnswers: 0,
  questions: []
};

// Safe storage wrapper to prevent file:// protocol errors
const safeStorage = {
  getItem: function (key) {
    try { return window.localStorage.getItem(key); } catch (e) { return window['mockStorage_' + key] || null; }
  },
  setItem: function (key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { window['mockStorage_' + key] = value; }
  }
};

// ==========================================
// DOM ELEMENTS
// ==========================================
const screens = document.querySelectorAll('.screen');
const playerNameInput = document.getElementById('player-name');
const btnStart = document.getElementById('btn-start');

// Game UI
const livesContainer = document.getElementById('lives-container');
const scoreDisplay = document.getElementById('score-display');
const progressInfo = document.getElementById('progress-info');
const progressBar = document.getElementById('progress-bar');
const progressPuki = document.getElementById('progress-puki');
const streakBanner = document.getElementById('streak-banner');
const streakCountSpan = document.getElementById('streak-count');

// Question UI
const scenarioLabel = document.getElementById('scenario-label');
const speechText = document.getElementById('speech-text');
const optionsGrid = document.getElementById('options-grid');

// Feedback UI
const feedbackBar = document.getElementById('feedback-bar');
const feedbackIcon = document.getElementById('feedback-icon');
const feedbackTitle = document.getElementById('feedback-title');
const feedbackDesc = document.getElementById('feedback-desc');
const btnContinue = document.getElementById('btn-continue');

// Results UI
const finalScore = document.getElementById('final-score');
const finalCorrect = document.getElementById('final-correct');
const finalStreak = document.getElementById('final-streak');
const resultsTitle = document.getElementById('results-title');
const resultsSub = document.getElementById('results-sub');

// Ranking UI
const podiumWrap = document.getElementById('podium-wrap');
const leaderboardList = document.getElementById('leaderboard-list');

// ==========================================
// INITIALIZATION
// ==========================================

function init() {
  playerNameInput.addEventListener('input', () => {
    btnStart.disabled = playerNameInput.value.trim().length === 0;
  });
  btnStart.disabled = true;

  // Try load previous name
  const savedName = safeStorage.getItem('puki_playerName');
  if (savedName) {
    playerNameInput.value = savedName;
    btnStart.disabled = false;
  }
}

function showScreen(screenId) {
  screens.forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');

  if (screenId === 'screen-ranking') {
    renderRanking();
  }
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ==========================================
// GAME LOGIC
// ==========================================

function startGame() {
  const name = playerNameInput.value.trim();
  if (!name) return;

  safeStorage.setItem('puki_playerName', name);

  // Reset state
  state = {
    playerName: name,
    currentQuestionIndex: 0,
    score: 0,
    lives: 3,
    streak: 0,
    maxStreak: 0,
    correctAnswers: 0,
    // Shuffle questions
    questions: [...GAME_DATA].sort(() => Math.random() - 0.5)
  };

  updateTopBar();
  loadQuestion();
  showScreen('screen-game');
}

function updateTopBar() {
  // Update Lives
  const hearts = livesContainer.querySelectorAll('.life');
  hearts.forEach((heart, index) => {
    if (index < state.lives) {
      heart.classList.remove('lost');
    } else {
      heart.classList.add('lost');
    }
  });

  // Update Score
  scoreDisplay.textContent = `⭐ ${state.score}`;

  // Update Progress
  const total = state.questions.length;
  const current = state.currentQuestionIndex;
  progressInfo.textContent = `${current}/${total}`;

  const percentage = (current / total) * 100;
  progressBar.style.width = `${percentage}%`;

  // Move mascot on progress bar
  progressPuki.style.position = 'absolute';
  progressPuki.style.left = `calc(${percentage}% - 10px)`;
  progressPuki.style.top = '-5px';
  progressPuki.style.transition = 'left 0.5s ease';

  // Streak banner
  if (state.streak >= 2) {
    streakCountSpan.textContent = state.streak;
    streakBanner.style.display = 'block';
  } else {
    streakBanner.style.display = 'none';
  }
}

function loadQuestion() {
  // Hide feedback bar
  feedbackBar.classList.remove('show', 'correct', 'incorrect');
  optionsGrid.innerHTML = '';

  const qData = state.questions[state.currentQuestionIndex];

  scenarioLabel.textContent = qData.scenario;
  speechText.textContent = qData.question;

  // Shuffle options
  const shuffledOptions = [...qData.options].sort(() => Math.random() - 0.5);

  shuffledOptions.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt.text;
    btn.onclick = () => selectOption(btn, opt);
    optionsGrid.appendChild(btn);
  });
}

function selectOption(btnElement, optionData) {
  // Disable all options
  const allBtns = optionsGrid.querySelectorAll('.option-btn');
  allBtns.forEach(b => b.disabled = true);

  btnElement.classList.add('selected');

  const isCorrect = optionData.isCorrect;

  if (isCorrect) {
    // Correct
    state.correctAnswers++;
    state.streak++;
    if (state.streak > state.maxStreak) state.maxStreak = state.streak;

    // Calculate points (base + streak bonus)
    const pointsEarned = 100 + (state.streak * 10);
    state.score += pointsEarned;

    showFeedback(true, '¡Excelente!', optionData.explanation);

    // Play correct sound (mock)
  } else {
    // Incorrect
    state.streak = 0;
    state.lives--;

    showFeedback(false, '¡Cuidado!', optionData.explanation);

    // Play error sound (mock)
  }

  updateTopBar();
}

function showFeedback(isCorrect, title, desc) {
  feedbackBar.classList.remove('correct', 'incorrect');
  feedbackBar.classList.add(isCorrect ? 'correct' : 'incorrect');
  feedbackBar.classList.add('show');

  feedbackIcon.textContent = isCorrect ? '✅' : '❌';
  feedbackTitle.textContent = title;
  feedbackDesc.textContent = desc;
}

function nextQuestion() {
  state.currentQuestionIndex++;

  if (state.lives <= 0) {
    endGame(false); // Game over
  } else if (state.currentQuestionIndex >= state.questions.length) {
    endGame(true); // Win
  } else {
    updateTopBar();
    loadQuestion();
  }
}

function endGame(won) {
  showScreen('screen-results');

  finalScore.textContent = state.score;
  finalCorrect.textContent = `${state.correctAnswers}/${state.questions.length}`;
  finalStreak.textContent = state.maxStreak;

  if (won) {
    resultsTitle.textContent = "¡Misión Cumplida!";
    resultsSub.textContent = "Eres un guardián de la salud preventiva.";
    document.getElementById('results-mascot').textContent = "🐶🏆";
    saveScore();
    fireConfetti();
  } else {
    resultsTitle.textContent = "¡Inténtalo de nuevo!";
    resultsSub.textContent = "Recuerda: Informarte y decir NO es clave.";
    document.getElementById('results-mascot').textContent = "🐶💪";
    // We can still save score even if lost
    saveScore();
  }
}

function restartGame() {
  startGame();
}

// ==========================================
// RANKING (LOCAL STORAGE MOCK)
// ==========================================

function saveScore() {
  const newEntry = {
    name: state.playerName,
    score: state.score,
    date: new Date().getTime()
  };

  let leaderboard = JSON.parse(safeStorage.getItem('puki_leaderboard') || '[]');
  leaderboard.push(newEntry);

  // Sort descending by score
  leaderboard.sort((a, b) => b.score - a.score);

  // Keep top 50
  leaderboard = leaderboard.slice(0, 50);

  safeStorage.setItem('puki_leaderboard', JSON.stringify(leaderboard));
}

const avatars = ['🐶', '🐱', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷'];

function renderRanking() {
  podiumWrap.innerHTML = '';
  leaderboardList.innerHTML = '';

  let leaderboard = JSON.parse(safeStorage.getItem('puki_leaderboard') || '[]');

  // Inject some fake data if empty
  if (leaderboard.length === 0) {
    leaderboard = [
      { name: "SST Master", score: 850 },
      { name: "Juan", score: 620 },
      { name: "María", score: 580 },
      { name: "Puki Fan", score: 400 }
    ];
    safeStorage.setItem('puki_leaderboard', JSON.stringify(leaderboard));
  }

  // Render Podium (Top 3)
  const top3 = leaderboard.slice(0, 3);
  const podiumOrder = [1, 0, 2]; // 2nd, 1st, 3rd for visual arrangement

  podiumOrder.forEach((index, i) => {
    const entry = top3[index];
    if (!entry) return;

    const rank = index + 1;
    const avatar = avatars[entry.name.length % avatars.length];

    const col = document.createElement('div');
    col.className = `podium-col podium-${rank}`;
    col.innerHTML = `
      <div class="podium-avatar">${avatar}</div>
      <div class="podium-name">${entry.name}</div>
      <div class="podium-score">${entry.score}</div>
      <div class="podium-block">#${rank}</div>
    `;
    podiumWrap.appendChild(col);
  });

  // Render List (4th onwards)
  leaderboard.forEach((entry, index) => {
    if (index < 3) return; // Skip top 3

    const avatar = avatars[entry.name.length % avatars.length];
    const isMe = entry.name === state.playerName && entry.score === state.score;

    const row = document.createElement('div');
    row.className = `rank-row ${isMe ? 'highlight-me' : ''}`;
    row.innerHTML = `
      <div class="rank-num">${index + 1}</div>
      <div class="rank-avatar">${avatar}</div>
      <div class="rank-info">
        <div class="rank-name">${entry.name}</div>
      </div>
      <div class="rank-pts">${entry.score} pts</div>
    `;
    leaderboardList.appendChild(row);
  });
}

// ==========================================
// EFFECTS
// ==========================================

function fireConfetti() {
  const container = document.getElementById('confetti-container');
  container.innerHTML = '';
  const colors = ['#84cc16', '#58cc02', '#ffc800', '#ffffff'];

  for (let i = 0; i < 50; i++) {
    const conf = document.createElement('div');
    conf.className = 'confetti';
    conf.style.left = Math.random() * 100 + '%';
    conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    // Random animation duration and delay
    const duration = Math.random() * 2 + 2;
    const delay = Math.random() * 1;

    conf.style.animation = `fall ${duration}s ${delay}s linear forwards`;
    container.appendChild(conf);
  }
}

// Add keyframes dynamically for confetti
const style = document.createElement('style');
style.textContent = `
  @keyframes fall {
    0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
    100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Start
window.onload = init;
