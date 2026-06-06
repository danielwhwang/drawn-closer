const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

const CATEGORIES = {
  playful: ["Playful", "✦"],
  memories: ["Stories", "◐"],
  dreams: ["Dreams", "☆"],
  values: ["Values", "◇"],
  connection: ["Connection", "∞"],
  romance: ["Romance", "♥"],
  spicy: ["Spicy", "♨"]
};

const defaults = {
  spicy: false,
  reduceMotion: false,
  categories: Object.keys(CATEGORIES).filter(c => c !== "spicy"),
  saved: [],
  custom: [],
  seen: []
};

let settings = {...defaults, ...load("drawn-closer-settings", {})};
let state = {
  screen: "home",
  mode: "guided",
  selectedCategories: [...settings.categories],
  current: null,
  drawn: [],
  level: 1,
  drawing: false
};

function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function persist() { save("drawn-closer-settings", settings); }
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[c]));
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}
function go(screen) { state.screen = screen; render(); window.scrollTo(0,0); }
function customPrompts() {
  return settings.custom.map((p, i) => ({id:`custom-${i}`, text:p.text, level:Number(p.level), category:p.category, deck:"custom", spicy:p.category === "spicy"}));
}
function allPrompts() { return [...window.PROMPTS, ...customPrompts()]; }
function header(title, back = "home") {
  return `<div class="topbar"><button class="icon-btn" data-go="${back}" aria-label="Go back">‹</button><span class="brand-mark">${title}</span><span style="width:44px"></span></div>`;
}

function render() {
  const screens = {home: homeScreen, setup: setupScreen, game: gameScreen, settings: settingsScreen, saved: savedScreen, custom: customScreen};
  app.innerHTML = screens[state.screen]();
  bind();
}

function homeScreen() {
  return `<section class="screen home-screen">
    <div class="topbar"><span class="brand-mark">closer</span><button class="icon-btn" data-go="settings" aria-label="Settings">⚙</button></div>
    <div><p class="eyebrow">A question can change the evening</p><h1>What might you discover tonight?</h1><p class="lede">A cozy deck for stories, laughter, and the things worth asking.</p></div>
    <div class="hero-deck" aria-hidden="true"><div class="mini-card"></div><div class="mini-card"></div><div class="mini-card"><div class="heart-art"></div><span class="spark one">✦</span><span class="spark two">✧</span></div></div>
    <div class="home-actions"><button class="primary-btn" data-go="setup">Start a date</button><button class="secondary-btn" data-go="saved">Saved cards · ${settings.saved.length}</button><p class="helper">Private, offline, and no answers are recorded.</p></div>
  </section>`;
}

function setupScreen() {
  const modes = [
    ["guided","↗","Guided journey","Starts light and gradually gets deeper"],
    ["shuffle","⤨","Shuffle everything","A surprise from your chosen categories"],
    ["light","☼","Keep it light","Playful questions and easy stories"]
  ];
  return `<section class="screen setup-screen">
    ${header("Set the mood")}
    <div><p class="eyebrow">New date</p><h2>How should the cards flow?</h2></div>
    <div class="mode-list">${modes.map(([id,icon,title,desc]) => `<button class="mode-card ${state.mode===id?"selected":""}" data-mode="${id}"><span class="mode-icon">${icon}</span><span><span class="mode-title">${title}</span><span class="mode-desc">${desc}</span></span><span class="check">✓</span></button>`).join("")}</div>
    <p class="section-label">Include categories</p>
    <div class="chips">${Object.entries(CATEGORIES).map(([id,[name,icon]]) => `<button class="chip ${id==="spicy"?"spicy":""} ${state.selectedCategories.includes(id)?"active":""}" data-category="${id}">${icon} ${name}</button>`).join("")}</div>
    <div class="sticky-bottom"><button class="primary-btn" data-start>Draw the first card</button></div>
  </section>`;
}

function gameScreen() {
  const p = state.current;
  const waiting = !p;
  return `<section class="screen game-screen">
    <div class="topbar"><button class="icon-btn" data-end aria-label="End date">×</button><div class="game-meta"><span class="level-pill" data-level>${gameLevelLabel()}</span><span data-count>${state.drawn.length} drawn</span></div><button class="icon-btn" data-go="settings" aria-label="Settings">⚙</button></div>
    <div class="deck-stage">
      <div class="card-shadow"></div>
      <article class="question-card ${waiting ? "waiting" : ""}" data-draw>
        ${waiting ? `<div class="tap-hint"><div class="tap-hint-inner"><span class="tap-icon">✦</span>Tap the deck<br><small style="color:#846c86;font-weight:600">to reveal a question</small></div></div>` : ""}
        <div class="card-top"><span data-card-category>${p ? CATEGORIES[p.category][0] : "closer"}</span><span data-card-icon>${p ? CATEGORIES[p.category][1] : "✦"}</span></div>
        <div class="motif ${p?.category || "romance"}" data-card-motif></div>
        <div class="question" data-card-question>${p ? escapeHtml(p.text) : ""}</div>
        <div class="card-foot" data-card-foot>${p ? "Take your time" : "Tap when you're ready"}</div>
      </article>
    </div>
    <div class="game-actions">
      <button class="action-btn" data-skip ${waiting || state.drawing ? "disabled" : ""}>Skip</button>
      <button class="action-btn ${p && settings.saved.includes(p.id)?"saved":""}" data-save ${waiting || state.drawing ? "disabled" : ""}>${p && settings.saved.includes(p.id)?"Saved":"Save"}</button>
      <button class="action-btn main" data-draw>${waiting?"Draw":"Next card"}</button>
    </div>
  </section>`;
}

function gameLevelLabel() {
  return state.mode === "guided" ? `Level ${state.level}` : state.mode === "light" ? "Keeping it light" : "Shuffled";
}

function settingsScreen() {
  return `<section class="screen">
    ${header("Settings", state.current ? "game" : "home")}
    <div><p class="eyebrow">Make it yours</p><h2>Settings</h2></div>
    <p class="section-label">During a date</p>
    <div class="panel">
      <div class="setting-row"><span><span class="setting-title">Include spicy cards</span><span class="setting-desc">Off by default. Make sure everyone opts in.</span></span><button class="toggle ${settings.spicy?"on":""}" data-toggle="spicy" aria-label="Toggle spicy cards"></button></div>
      <div class="setting-row"><span><span class="setting-title">Reduce animation</span><span class="setting-desc">Uses a simpler card transition.</span></span><button class="toggle ${settings.reduceMotion?"on":""}" data-toggle="reduceMotion" aria-label="Toggle reduced animation"></button></div>
    </div>
    <p class="section-label">Your deck</p>
    <div class="mode-list">
      <button class="mode-card" data-go="custom"><span class="mode-icon">＋</span><span><span class="mode-title">Custom questions</span><span class="mode-desc">${settings.custom.length} cards you added</span></span><span>›</span></button>
      <button class="mode-card" data-go="saved"><span class="mode-icon">♥</span><span><span class="mode-title">Saved cards</span><span class="mode-desc">${settings.saved.length} favorites</span></span><span>›</span></button>
    </div>
    <p class="section-label">Privacy</p>
    <button class="danger-btn" data-clear-history>Clear draw history</button>
  </section>`;
}

function savedScreen() {
  const saved = allPrompts().filter(p => settings.saved.includes(p.id));
  return `<section class="screen">${header("Saved cards")}<div><p class="eyebrow">Worth returning to</p><h2>Saved cards</h2></div>
    ${saved.length ? `<div class="list">${saved.map(p => `<div class="list-item"><p>${escapeHtml(p.text)}</p><div class="list-meta">${CATEGORIES[p.category][0]} · Level ${p.level}</div></div>`).join("")}</div>` : `<div class="empty">Save a card during a date and it will wait for you here.</div>`}
  </section>`;
}

function customScreen() {
  return `<section class="screen">${header("My cards","settings")}<div><p class="eyebrow">Your private deck</p><h2>Add a question</h2><p class="lede">Good for questions you write yourself or cards from a deck you own.</p></div>
    <div class="panel" style="margin-top:20px"><form class="form-grid" id="custom-form"><textarea class="textarea" name="text" required maxlength="240" placeholder="What would you love to ask?"></textarea><select class="input" name="category">${Object.entries(CATEGORIES).map(([id,[name]]) => `<option value="${id}">${name}</option>`).join("")}</select><select class="input" name="level"><option value="1">Level 1 · Light</option><option value="2">Level 2 · Meaningful</option><option value="3">Level 3 · Deep</option></select><button class="primary-btn" type="submit">Add to my deck</button></form></div>
    ${settings.custom.length ? `<div class="list">${settings.custom.slice().reverse().map(p => `<div class="list-item"><p>${escapeHtml(p.text)}</p><div class="list-meta">${CATEGORIES[p.category][0]} · Level ${p.level}</div></div>`).join("")}</div>` : ""}
  </section>`;
}

function bind() {
  document.querySelectorAll("[data-go]").forEach(el => el.onclick = () => go(el.dataset.go));
  document.querySelectorAll("[data-mode]").forEach(el => el.onclick = () => { state.mode = el.dataset.mode; render(); });
  document.querySelectorAll("[data-category]").forEach(el => el.onclick = () => toggleCategory(el.dataset.category));
  document.querySelectorAll("[data-draw]").forEach(el => el.onclick = drawCard);
  document.querySelector("[data-start]")?.addEventListener("click", startDate);
  document.querySelector("[data-skip]")?.addEventListener("click", () => { showToast("Skipped"); drawCard(); });
  document.querySelector("[data-save]")?.addEventListener("click", toggleSave);
  document.querySelector("[data-end]")?.addEventListener("click", endDate);
  document.querySelectorAll("[data-toggle]").forEach(el => el.onclick = () => toggleSetting(el.dataset.toggle));
  document.querySelector("[data-clear-history]")?.addEventListener("click", clearHistory);
  document.querySelector("#custom-form")?.addEventListener("submit", addCustom);
}

function toggleCategory(category) {
  if (category === "spicy" && !settings.spicy) {
    consentModal();
    return;
  }
  const list = state.selectedCategories;
  if (list.includes(category)) {
    if (list.length === 1) return showToast("Keep at least one category");
    state.selectedCategories = list.filter(c => c !== category);
  } else state.selectedCategories.push(category);
  render();
}

function consentModal() {
  const wrap = document.createElement("div");
  wrap.className = "modal-wrap";
  wrap.innerHTML = `<div class="modal"><p class="eyebrow">A quick check-in</p><h2>Include spicy cards?</h2><p>These cards explore attraction, desire, and physical closeness. Make sure everyone playing is comfortable opting in. You can always skip any card.</p><div class="modal-actions"><button class="primary-btn" data-consent>Everyone opts in</button><button class="secondary-btn" data-cancel>Not tonight</button></div></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector("[data-consent]").onclick = () => { settings.spicy = true; persist(); state.selectedCategories.push("spicy"); wrap.remove(); render(); };
  wrap.querySelector("[data-cancel]").onclick = () => wrap.remove();
}

function startDate() {
  if (!state.selectedCategories.length) return showToast("Choose at least one category");
  state.current = null;
  state.drawn = [];
  state.level = 1;
  go("game");
}

function eligiblePrompts() {
  let pool = allPrompts().filter(p => state.selectedCategories.includes(p.category) && (!p.spicy || settings.spicy) && !state.drawn.includes(p.id));
  if (state.mode === "light") pool = pool.filter(p => p.level === 1);
  if (state.mode === "guided") {
    const targetLevel = Math.min(3, 1 + Math.floor(state.drawn.length / 5));
    state.level = targetLevel;
    const leveled = pool.filter(p => p.level === targetLevel);
    if (leveled.length) pool = leveled;
  }
  const unseen = pool.filter(p => !settings.seen.includes(p.id));
  return unseen.length ? unseen : pool;
}

function updateGameDom() {
  const p = state.current;
  const waiting = !p;
  const card = document.querySelector(".question-card");
  if (!card) return;

  card.querySelector(".tap-hint")?.remove();
  card.querySelector("[data-card-category]").textContent = p ? CATEGORIES[p.category][0] : "closer";
  card.querySelector("[data-card-icon]").textContent = p ? CATEGORIES[p.category][1] : "✦";
  card.querySelector("[data-card-question]").textContent = p?.text || "";
  card.querySelector("[data-card-foot]").textContent = p ? "Take your time" : "Tap when you're ready";
  card.querySelector("[data-card-motif]").className = `motif ${p?.category || "romance"}`;
  document.querySelector("[data-level]").textContent = gameLevelLabel();
  document.querySelector("[data-count]").textContent = `${state.drawn.length} drawn`;

  const skip = document.querySelector("[data-skip]");
  const saveButton = document.querySelector("[data-save]");
  const drawButtons = document.querySelectorAll("[data-draw]");
  skip.disabled = waiting || state.drawing;
  saveButton.disabled = waiting || state.drawing;
  saveButton.textContent = p && settings.saved.includes(p.id) ? "Saved" : "Save";
  saveButton.classList.toggle("saved", Boolean(p && settings.saved.includes(p.id)));
  drawButtons.forEach(button => {
    button.disabled = state.drawing;
    if (button.classList.contains("main")) button.textContent = waiting ? "Draw" : "Next card";
  });
}

function playCardAnimation(card, className) {
  return new Promise(resolve => {
    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      card.removeEventListener("animationend", onAnimationEnd);
      card.classList.remove(className);
      resolve();
    };
    const onAnimationEnd = event => {
      if (event.target === card) finish();
    };

    card.classList.remove("waiting", "card-out", "card-in");
    void card.offsetWidth;
    card.addEventListener("animationend", onAnimationEnd);
    card.classList.add(className);
    setTimeout(finish, className === "card-out" ? 500 : 750);
  });
}

async function drawCard() {
  if (state.drawing) return;
  const pool = eligiblePrompts();
  if (!pool.length) {
    state.drawn = [];
    settings.seen = [];
    persist();
    showToast("Deck reshuffled");
    return drawCard();
  }
  const next = pool[Math.floor(Math.random() * pool.length)];
  const card = document.querySelector(".question-card");
  const hadCurrentCard = Boolean(state.current);
  const finishDraw = () => {
    state.current = next;
    state.drawn.push(next.id);
    settings.seen = [...settings.seen.filter(id => id !== next.id), next.id].slice(-45);
    settings.categories = [...state.selectedCategories];
    persist();
  };

  state.drawing = true;
  updateGameDom();

  if (settings.reduceMotion || !card) {
    finishDraw();
    state.drawing = false;
    updateGameDom();
    return;
  }

  try {
    if (hadCurrentCard) await playCardAnimation(card, "card-out");
    finishDraw();
    updateGameDom();
    await playCardAnimation(card, "card-in");
  } finally {
    state.drawing = false;
    updateGameDom();
  }
}

function toggleSave() {
  if (!state.current) return;
  const id = state.current.id;
  if (settings.saved.includes(id)) {
    settings.saved = settings.saved.filter(x => x !== id);
    showToast("Removed from saved");
  } else {
    settings.saved.push(id);
    showToast("Card saved");
  }
  persist();
  if (state.screen === "game") updateGameDom();
  else render();
}

function endDate() {
  const wrap = document.createElement("div");
  wrap.className = "modal-wrap";
  wrap.innerHTML = `<div class="modal"><p class="eyebrow">Until next time</p><h2>End this date?</h2><p>You drew ${state.drawn.length} ${state.drawn.length === 1 ? "card" : "cards"}. Saved cards will still be waiting for you.</p><div class="modal-actions"><button class="primary-btn" data-confirm>End date</button><button class="secondary-btn" data-cancel>Keep playing</button></div></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector("[data-confirm]").onclick = () => { state.current = null; state.drawn = []; wrap.remove(); go("home"); };
  wrap.querySelector("[data-cancel]").onclick = () => wrap.remove();
}

function toggleSetting(key) {
  if (key === "spicy" && !settings.spicy) return consentModal();
  settings[key] = !settings[key];
  if (key === "spicy" && !settings.spicy) state.selectedCategories = state.selectedCategories.filter(c => c !== "spicy");
  persist();
  render();
}

function clearHistory() {
  settings.seen = [];
  persist();
  showToast("Draw history cleared");
}

function addCustom(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  settings.custom.push({text:data.get("text").trim(), category:data.get("category"), level:Number(data.get("level"))});
  persist();
  showToast("Question added");
  render();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js"));
}

render();
