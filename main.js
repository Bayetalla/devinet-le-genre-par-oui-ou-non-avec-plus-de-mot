// BASE DE DONNÉES PAR NIVEAUX
const database = {
  1: [
    {
      word: "Maison",
      gender: "F",
      rule: "Maison est un nom féminin (La maison).",
    },
    {
      word: "Soleil",
      gender: "M",
      rule: "Les mots terminés en '-eil' sont masculins.",
    },
    { word: "Voiture", gender: "F", rule: "Nom féminin (La voiture)." },
    { word: "Chien", gender: "M", rule: "Nom masculin (Le chien)." },
    { word: "Table", gender: "F", rule: "Nom commun féminin." },
    {
      word: "Arbre",
      gender: "M",
      rule: "La plupart des noms d'arbres sont masculins.",
    },
    { word: "Fleur", gender: "F", rule: "Nom féminin (La fleur)." },
    {
      word: "Livre",
      gender: "M",
      rule: "Le livre (ouvrage) est masculin.",
    },
    { word: "Porte", gender: "F", rule: "Nom commun féminin." },
    {
      word: "Jardin",
      gender: "M",
      rule: "Les mots en '-in' sont généralement masculins.",
    },
    { word: "Chaise", gender: "F", rule: "Nom féminin." },
    { word: "Crayon", gender: "M", rule: "Nom masculin (Un crayon)." },
    { word: "Pomme", gender: "F", rule: "Nom féminin (Une pomme)." },
    { word: "Poisson", gender: "M", rule: "Nom masculin (Le poisson)." },
    { word: "Fenêtre", gender: "F", rule: "Nom féminin." },
    {
      word: "Chapeau",
      gender: "M",
      rule: "Les mots en '-eau' sont masculins.",
    },
    { word: "Lune", gender: "F", rule: "Nom féminin." },
    {
      word: "Bateau",
      gender: "M",
      rule: "Les mots en '-eau' sont masculins.",
    },
    { word: "Robe", gender: "F", rule: "Nom féminin." },
    { word: "Garçon", gender: "M", rule: "Nom masculin." },
  ],
  2: [
    {
      word: "Problème",
      gender: "M",
      rule: "Les mots d'origine grecque finissant par '-ème' sont masculins.",
    },
    {
      word: "Squelette",
      gender: "M",
      rule: "Piège : malgré le '-ette', squelette est masculin !",
    },
    {
      word: "Silence",
      gender: "M",
      rule: "Exception : silence est un nom masculin.",
    },
    {
      word: "Image",
      gender: "F",
      rule: "Exception : image est un nom féminin.",
    },
    {
      word: "Système",
      gender: "M",
      rule: "Les mots finissant par '-ème' sont masculins.",
    },
    {
      word: "Chaleur",
      gender: "F",
      rule: "Les noms abstraits en '-eur' sont féminins.",
    },
    {
      word: "Courage",
      gender: "M",
      rule: "Les mots terminés en '-age' sont masculins.",
    },
    { word: "Page", gender: "F", rule: "Exception : page est féminin." },
    { word: "Avion", gender: "M", rule: "Nom masculin (Un avion)." },
    { word: "Étoile", gender: "F", rule: "Nom féminin (Une étoile)." },
    { word: "Période", gender: "F", rule: "Nom féminin." },
    { word: "Cahier", gender: "M", rule: "Nom masculin." },
    { word: "Musique", gender: "F", rule: "Nom féminin." },
    { word: "Rivière", gender: "F", rule: "Nom féminin." },
    {
      word: "Village",
      gender: "M",
      rule: "Les mots en '-age' sont masculins.",
    },
    {
      word: "Gâteau",
      gender: "M",
      rule: "Les mots en '-eau' sont masculins.",
    },
    {
      word: "Plage",
      gender: "F",
      rule: "Exception : plage est un nom féminin.",
    },
    {
      word: "Fromage",
      gender: "M",
      rule: "Les mots en '-age' sont masculins.",
    },
    { word: "Mer", gender: "F", rule: "Nom féminin (La mer)." },
    { word: "Soleil", gender: "M", rule: "Nom masculin." },
  ],
};
// Fonction pour charger les mots depuis un fichier JSON
async function loadWordDatabase() {
  try {
    const response = await fetch("words.json");
    database = await response.json();
    console.log("Base de données de mots chargée avec succès !");
  } catch (error) {
    console.error("Erreur lors du chargement des mots :", error);
  }
}
const TOTAL_QUESTIONS = 20;
let currentLevel = 1;
let players = [];
let activePlayerIndex = 0;
let chartObj = null;

// --- GENERATION DES CHAMPS DE SAISIE ---
function generatePlayerInputs() {
  const count = parseInt(document.getElementById("num-players").value) || 1;
  const container = document.getElementById("players-inputs");
  container.innerHTML = "";

  for (let i = 1; i <= count; i++) {
    container.innerHTML += `
          <input type="text" id="p-name-${i}" class="form-input" value="Joueur ${i}" placeholder="Nom du Joueur ${i}">
        `;
  }
}

// --- INITIALISATION DE LA PARTIE ---
function initGame(level) {
  currentLevel = level;
  const count = parseInt(document.getElementById("num-players").value) || 1;
  const currentData = database[currentLevel] || database[1];

  players = [];
  for (let i = 1; i <= count; i++) {
    const inputVal = document.getElementById(`p-name-${i}`)?.value.trim();
    const playerName = inputVal || `Joueur ${i}`;

    // Mélanger les mots pour chaque joueur
    const shuffledWords = [...currentData]
      .sort(() => Math.random() - 0.5)
      .slice(0, TOTAL_QUESTIONS);

    players.push({
      name: playerName,
      score: 0,
      index: 0,
      done: false,
      words: shuffledWords,
    });
  }

  // Premier joueur tiré AU HASARD
  activePlayerIndex = Math.floor(Math.random() * players.length);

  document.getElementById("setup-screen").style.display = "none";
  document.getElementById("results-screen").style.display = "none";
  document.getElementById("game-screen").style.display = "block";
  document.getElementById("level-badge").innerText = `Niveau ${currentLevel}`;

  renderQuestion();
}

// --- AFFICHAGE DE LA QUESTION D'UN JOUEUR ---
function renderQuestion() {
  // Si tous les joueurs ont fini leurs 20 mots
  if (players.every((p) => p.done)) {
    displayResults();
    return;
  }

  // Si le joueur actuel a fini, passer au joueur disponible suivant
  while (players[activePlayerIndex].done) {
    activePlayerIndex = (activePlayerIndex + 1) % players.length;
  }

  const p = players[activePlayerIndex];
  const q = p.words[p.index];

  // Masquer l'erreur / Afficher les boutons
  document.getElementById("feedback-box").style.display = "none";
  document.getElementById("choice-buttons").style.display = "grid";
  toggleButtons(true);

  // Mettre à jour l'interface
  document.getElementById("player-turn-display").innerText =
    `🎮 Tour de : ${p.name}`;
  document.getElementById("word-text").innerText = q.word;
  document.getElementById("progress-text").innerText =
    `${p.index + 1} / ${TOTAL_QUESTIONS}`;
  document.getElementById("progress-bar").style.width =
    `${(p.index / TOTAL_QUESTIONS) * 100}%`;

  playAudio();
}

function toggleButtons(enable) {
  document.getElementById("btn-m").disabled = !enable;
  document.getElementById("btn-f").disabled = !enable;
}

function playAudio() {
  const p = players[activePlayerIndex];
  const word = p.words[p.index].word;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(word);
    msg.lang = "fr-FR";
    window.speechSynthesis.speak(msg);
  }
}

// --- SOUMISSION DE LA RÉPONSE ---
function submitAnswer(choice) {
  toggleButtons(false);
  const p = players[activePlayerIndex];
  const q = p.words[p.index];

  if (choice === q.gender) {
    // BONNE RÉPONSE : il gagne 1 point et il REJOUE
    p.score++;
    p.index++;

    if (p.index >= TOTAL_QUESTIONS) {
      p.done = true;
      activePlayerIndex = (activePlayerIndex + 1) % players.length;
    }
    renderQuestion();
  } else {
    // MAUVAISE RÉPONSE : Il passe son tour, le mot est compté
    p.index++;
    if (p.index >= TOTAL_QUESTIONS) {
      p.done = true;
    }

    // Afficher l'explication et attendre le clic
    document.getElementById("choice-buttons").style.display = "none";
    document.getElementById("explanation-text").innerText = q.rule;
    document.getElementById("feedback-box").style.display = "block";
  }
}

function nextPlayerTurn() {
  activePlayerIndex = (activePlayerIndex + 1) % players.length;
  renderQuestion();
}

// --- ÉCRAN FINAL DE RÉSULTATS ---
function displayResults() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();

  document.getElementById("game-screen").style.display = "none";
  document.getElementById("results-screen").style.display = "block";

  // Trier les joueurs du meilleur au moins bon
  const ranked = [...players].sort((a, b) => b.score - a.score);

  let unlockNext = false;
  const tbody = document.getElementById("ranking-body");
  tbody.innerHTML = "";

  ranked.forEach((p, idx) => {
    const pct = Math.round((p.score / TOTAL_QUESTIONS) * 100);
    if (pct >= 90) unlockNext = true;

    const medals = ["🥇 1er", "🥈 2ème", "🥉 3ème"];
    const rankLabel = medals[idx] || `${idx + 1}ème`;

    tbody.innerHTML += `
          <tr>
            <td><strong>${rankLabel}</strong></td>
            <td>${p.name}</td>
            <td>${p.score} / ${TOTAL_QUESTIONS}</td>
            <td><strong>${pct}%</strong></td>
          </tr>
        `;
  });

  // Afficher / Cacher le déblocage du niveau supérieur
  document.getElementById("btn-next-level").style.display = unlockNext
    ? "block"
    : "none";
  document.getElementById("banner-unlock").style.display = unlockNext
    ? "block"
    : "none";

  renderGraph(ranked);
}

function renderGraph(ranked) {
  const ctx = document.getElementById("scoreChart").getContext("2d");
  if (chartObj) chartObj.destroy();

  chartObj = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ranked.map((p) => p.name),
      datasets: [
        {
          label: "Mots valides",
          data: ranked.map((p) => p.score),
          backgroundColor: "#2563eb",
        },
        {
          label: "Pourcentage (%)",
          data: ranked.map((p) =>
            Math.round((p.score / TOTAL_QUESTIONS) * 100),
          ),
          backgroundColor: "#22c55e",
        },
      ],
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true, max: 100 } },
    },
  });
}

// --- ACTIONS BOUTONS FINAUX ---
function goToNextLevel() {
  initGame(currentLevel + 1);
}

function replayLevel() {
  initGame(currentLevel);
}

function backToMenu() {
  document.getElementById("results-screen").style.display = "none";
  document.getElementById("setup-screen").style.display = "block";
}

// Initialisation au chargement de la page
window.onload = () =>{
  generatePlayerInputs;
  loadWordDatabase;
}
