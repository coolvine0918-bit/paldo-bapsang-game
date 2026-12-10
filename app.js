// 팔도 맛 기행: 우리 땅 밥상 차리기 - 메인 게임 로직

const STORAGE_KEY = "paldo_bapsang_save_v2";
const TIME_ATTACK_LIMIT =
  (window.PALDO_CONFIG && Number(window.PALDO_CONFIG.TIME_ATTACK_SECONDS)) || 300;

const state = {
  player: { x: 42, y: 28, facingLeft: false }, // % coordinates on map
  autoTarget: null, // { x, y, regionId } when tapping a pin
  keys: { up: false, down: false, left: false, right: false },
  solvedQuests: new Set(),
  collectedFoods: new Set(),
  score: 0,
  soundEnabled: true,
  nearbyRegionId: null,
  activeRegionId: null,
  activeQuestIdx: 0,
  activeFilter: "all",
  table: {
    rice: null,
    soup: null,
    main1: null,
    main2: null,
    side: null,
    dessert: null
  },
  // Competition & Time Attack state
  studentName: "",
  mode: "timeattack", // "timeattack" | "speedrun"
  gameStarted: false,
  gameFinished: false,
  elapsedSeconds: 0,
  remainingSeconds: TIME_ATTACK_LIMIT,
  penaltySeconds: 0,
  combo: 0,
  maxCombo: 0,
  questAttempts: {}, // { [questId]: wrongCount }
  firstTryQuests: new Set(),
  wrongCount: 0,
  sheetSubmitted: false
};

// DOM Elements
const mapBoard = document.getElementById("map-board");
const pinsLayer = document.getElementById("pins-layer");
const playerEl = document.getElementById("player");
const arrivalBanner = document.getElementById("arrival-banner");
const arrivalTag = document.getElementById("arrival-region-tag");
const arrivalName = document.getElementById("arrival-region-name");
const arrivalProgress = document.getElementById("arrival-progress");
const btnEnterRegion = document.getElementById("btn-enter-region");
const hintToast = document.getElementById("map-hint-toast");

const statQuiz = document.getElementById("stat-quiz");
const statFood = document.getElementById("stat-food");
const statScore = document.getElementById("stat-score");
const statTimerPill = document.getElementById("stat-timer-pill");
const statTimerLabel = document.getElementById("stat-timer-label");
const statTimer = document.getElementById("stat-timer");
const statComboPill = document.getElementById("stat-combo-pill");
const statCombo = document.getElementById("stat-combo");
const bapsangBadge = document.getElementById("bapsang-badge");

// Audio Context (Web Audio API - offline friendly)
let audioCtx = null;
let lastStepSoundAt = 0;

function playTone(type) {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;

    const beep = (freq, startOffset, dur, oscType = "triangle", vol = 0.12, endFreq = null) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + startOffset + dur);
      }
      gain.gain.setValueAtTime(vol, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.01);
    };

    if (type === "step") {
      beep(190, 0, 0.055, "sine", 0.045, 110);
    } else if (type === "arrive") {
      beep(523.25, 0, 0.14, "sine", 0.09);
      beep(659.25, 0.08, 0.18, "sine", 0.09);
    } else if (type === "click") {
      beep(440, 0, 0.06, "sine", 0.06, 520);
    } else if (type === "open") {
      beep(392, 0, 0.12, "triangle", 0.08);
      beep(523.25, 0.06, 0.16, "triangle", 0.08);
    } else if (type === "correct") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        beep(freq, i * 0.075, 0.24, "triangle", 0.13);
      });
    } else if (type === "wrong") {
      beep(240, 0, 0.16, "sawtooth", 0.07, 165);
      beep(180, 0.1, 0.2, "sine", 0.09, 140);
    } else if (type === "place") {
      beep(587.33, 0, 0.08, "triangle", 0.11);
      beep(880, 0.04, 0.12, "sine", 0.08);
    } else if (type === "complete") {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
        beep(freq, i * 0.085, 0.3, "triangle", 0.13);
      });
    }
  } catch (e) {
    // Ignore audio errors on restricted devices
  }
}

// Lookup helpers
function getAllFoods() {
  const list = [];
  REGIONS.forEach(r => {
    r.quests.forEach(q => {
      list.push({ ...q.food, explain: q.explain, regionId: r.id });
    });
  });
  return list;
}

function getFoodById(foodId) {
  return getAllFoods().find(f => f.id === foodId) || null;
}

function getRegionById(regionId) {
  return REGIONS.find(r => r.id === regionId) || null;
}

// Persistence
function saveProgress() {
  try {
    const data = {
      player: state.player,
      solvedQuests: Array.from(state.solvedQuests),
      collectedFoods: Array.from(state.collectedFoods),
      score: state.score,
      table: state.table,
      studentName: state.studentName,
      mode: state.mode,
      gameStarted: state.gameStarted,
      gameFinished: state.gameFinished,
      elapsedSeconds: state.elapsedSeconds,
      remainingSeconds: state.remainingSeconds,
      penaltySeconds: state.penaltySeconds,
      combo: state.combo,
      maxCombo: state.maxCombo,
      questAttempts: state.questAttempts,
      firstTryQuests: Array.from(state.firstTryQuests),
      wrongCount: state.wrongCount,
      sheetSubmitted: state.sheetSubmitted
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data.player) state.player = data.player;
    if (Array.isArray(data.solvedQuests)) state.solvedQuests = new Set(data.solvedQuests);
    if (Array.isArray(data.collectedFoods)) state.collectedFoods = new Set(data.collectedFoods);
    if (typeof data.score === "number") state.score = data.score;
    if (data.table) state.table = { ...state.table, ...data.table };
    if (typeof data.studentName === "string") state.studentName = data.studentName;
    if (data.mode === "timeattack" || data.mode === "speedrun") state.mode = data.mode;
    if (typeof data.gameStarted === "boolean") state.gameStarted = data.gameStarted;
    if (typeof data.gameFinished === "boolean") state.gameFinished = data.gameFinished;
    if (typeof data.elapsedSeconds === "number") state.elapsedSeconds = data.elapsedSeconds;
    if (typeof data.remainingSeconds === "number") state.remainingSeconds = data.remainingSeconds;
    if (typeof data.penaltySeconds === "number") state.penaltySeconds = data.penaltySeconds;
    if (typeof data.combo === "number") state.combo = data.combo;
    if (typeof data.maxCombo === "number") state.maxCombo = data.maxCombo;
    if (data.questAttempts && typeof data.questAttempts === "object") state.questAttempts = data.questAttempts;
    if (Array.isArray(data.firstTryQuests)) state.firstTryQuests = new Set(data.firstTryQuests);
    if (typeof data.wrongCount === "number") state.wrongCount = data.wrongCount;
    if (typeof data.sheetSubmitted === "boolean") state.sheetSubmitted = data.sheetSubmitted;
    return true;
  } catch (e) {
    return false;
  }
}

function formatTime(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateTimerHUD() {
  if (state.mode === "timeattack") {
    statTimerLabel.textContent = "남은시간";
    statTimer.textContent = formatTime(state.remainingSeconds);
    statTimerPill.classList.toggle("warning", state.remainingSeconds <= 60 && state.remainingSeconds > 20);
    statTimerPill.classList.toggle("danger", state.remainingSeconds <= 20);
  } else {
    statTimerLabel.textContent = "경과시간";
    statTimer.textContent = formatTime(state.elapsedSeconds);
    statTimerPill.classList.remove("warning", "danger");
  }
}

// Render Map Pins
function renderPins() {
  pinsLayer.innerHTML = "";
  REGIONS.forEach(region => {
    const solvedCount = region.quests.filter(q => state.solvedQuests.has(q.id)).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "region-pin";
    btn.dataset.regionId = region.id;
    btn.style.left = `${region.x}%`;
    btn.style.top = `${region.y}%`;

    if (solvedCount === 2) btn.classList.add("completed");
    else if (solvedCount === 1) btn.classList.add("partial");

    if (state.nearbyRegionId === region.id) btn.classList.add("nearby");

    btn.innerHTML = `
      <span class="pin-marker">${solvedCount === 2 ? "✓" : `${solvedCount}/2`}</span>
      <span class="pin-label">${region.name}</span>
    `;

    // Tapping a pin smoothly walks the character there (great for tablet convenience)
    btn.addEventListener("click", () => {
      state.autoTarget = { x: region.x, y: region.y, regionId: region.id };
      hintToast.classList.add("hidden");
    });

    pinsLayer.appendChild(btn);
  });
}

function updateHUD() {
  statQuiz.textContent = `${state.solvedQuests.size} / 20`;
  statFood.textContent = `${state.collectedFoods.size} / 20`;
  statScore.textContent = `${state.score}점`;

  if (state.combo >= 2) {
    statCombo.textContent = state.combo;
    statComboPill.classList.remove("hidden");
  } else {
    statComboPill.classList.add("hidden");
  }
  updateTimerHUD();

  const hasFoodNotOnTable = Array.from(state.collectedFoods).some(
    fid => !Object.values(state.table).includes(fid)
  );
  bapsangBadge.classList.toggle("hidden", !hasFoodNotOnTable);
}

// Movement & Game Loop
let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const anyModalOpen =
    !document.getElementById("quiz-modal").classList.contains("hidden") ||
    !document.getElementById("bapsang-modal").classList.contains("hidden") ||
    !document.getElementById("dex-modal").classList.contains("hidden") ||
    !document.getElementById("help-modal").classList.contains("hidden") ||
    !document.getElementById("start-modal").classList.contains("hidden") ||
    !document.getElementById("result-modal").classList.contains("hidden");

  let dx = 0;
  let dy = 0;

  if (!anyModalOpen) {
    if (state.keys.left) dx -= 1;
    if (state.keys.right) dx += 1;
    if (state.keys.up) dy -= 1;
    if (state.keys.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      state.autoTarget = null; // manual input overrides auto-walk
      hintToast.classList.add("hidden");
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    } else if (state.autoTarget) {
      const tdx = state.autoTarget.x - state.player.x;
      const tdy = state.autoTarget.y - state.player.y;
      const dist = Math.hypot(tdx, tdy);
      if (dist < 1.2) {
        const targetRegionId = state.autoTarget.regionId;
        state.autoTarget = null;
        openRegionQuiz(targetRegionId);
      } else {
        dx = tdx / dist;
        dy = tdy / dist;
      }
    }
  }

  const speed = 26; // % per second
  const isMoving = dx !== 0 || dy !== 0;

  if (isMoving) {
    state.player.x = Math.max(8, Math.min(92, state.player.x + dx * speed * dt));
    state.player.y = Math.max(10, Math.min(94, state.player.y + dy * speed * dt));
    if (dx < -0.1) state.player.facingLeft = true;
    else if (dx > 0.1) state.player.facingLeft = false;
    if (now - lastStepSoundAt > 280) {
      lastStepSoundAt = now;
      playTone("step");
    }
  }

  playerEl.style.left = `${state.player.x}%`;
  playerEl.style.top = `${state.player.y}%`;
  playerEl.classList.toggle("walking", isMoving);
  playerEl.classList.toggle("face-left", state.player.facingLeft);

  // Check proximity to regions
  let closest = null;
  let minDist = 7.5; // proximity threshold in %
  REGIONS.forEach(r => {
    const d = Math.hypot(r.x - state.player.x, r.y - state.player.y);
    if (d < minDist) {
      minDist = d;
      closest = r;
    }
  });

  const newNearbyId = closest ? closest.id : null;
  if (newNearbyId !== state.nearbyRegionId) {
    state.nearbyRegionId = newNearbyId;
    if (newNearbyId) playTone("arrive");
    document.querySelectorAll(".region-pin").forEach(el => {
      el.classList.toggle("nearby", el.dataset.regionId === newNearbyId);
    });
    updateArrivalBanner(closest);
  }

  requestAnimationFrame(gameLoop);
}

function updateArrivalBanner(region) {
  if (!region) {
    arrivalBanner.classList.add("hidden");
    return;
  }
  const solvedCount = region.quests.filter(q => state.solvedQuests.has(q.id)).length;
  arrivalTag.textContent = region.area;
  arrivalName.textContent = region.name;
  arrivalProgress.textContent = `${solvedCount} / 2 퀴즈 해결`;
  arrivalBanner.classList.remove("hidden");
}

// Keyboard Controls
window.addEventListener("keydown", e => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
    return;
  }
  if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") state.keys.up = true;
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") state.keys.down = true;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = true;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = true;

  if ((e.key === " " || e.key === "Enter") && state.nearbyRegionId) {
    const quizModal = document.getElementById("quiz-modal");
    const startModal = document.getElementById("start-modal");
    const resultModal = document.getElementById("result-modal");
    if (
      quizModal.classList.contains("hidden") &&
      startModal.classList.contains("hidden") &&
      resultModal.classList.contains("hidden")
    ) {
      e.preventDefault();
      openRegionQuiz(state.nearbyRegionId);
    }
  }
});

window.addEventListener("keyup", e => {
  if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") state.keys.up = false;
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") state.keys.down = false;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = false;
});

// Virtual D-Pad Pointer Events (Multi-touch / Tablet ready)
document.querySelectorAll(".dpad-btn").forEach(btn => {
  const dir = btn.dataset.dir;
  const setDir = active => {
    state.keys[dir] = active;
    btn.classList.toggle("active", active);
  };
  btn.addEventListener("pointerdown", e => {
    e.preventDefault();
    setDir(true);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(evt => {
    btn.addEventListener(evt, () => setDir(false));
  });
});

// Quiz Modal Logic
const quizModal = document.getElementById("quiz-modal");
const quizRegionBadge = document.getElementById("quiz-region-badge");
const quizRegionTitle = document.getElementById("quiz-region-title");
const quizRegionDesc = document.getElementById("quiz-region-desc");
const quizCategoryPill = document.getElementById("quiz-category-pill");
const quizQuestionText = document.getElementById("quiz-question-text");
const quizOptionsEl = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");
const feedbackHeader = document.getElementById("feedback-header");
const feedbackExplain = document.getElementById("feedback-explain");
const rewardPreview = document.getElementById("reward-preview");
const rewardImg = document.getElementById("reward-img");
const rewardName = document.getElementById("reward-name");
const rewardCat = document.getElementById("reward-cat");

function openRegionQuiz(regionId) {
  const region = getRegionById(regionId);
  if (!region) return;
  state.activeRegionId = regionId;

  // Auto-select first unsolved quest if any
  const firstUnsolved = region.quests.findIndex(q => !state.solvedQuests.has(q.id));
  state.activeQuestIdx = firstUnsolved !== -1 ? firstUnsolved : 0;

  quizRegionBadge.textContent = region.area;
  quizRegionTitle.textContent = region.name;
  quizRegionDesc.textContent = region.desc;

  renderQuestView();
  quizModal.classList.remove("hidden");
}

function renderQuestView() {
  const region = getRegionById(state.activeRegionId);
  if (!region) return;

  // Update tabs
  document.querySelectorAll(".quest-tab").forEach((tab, idx) => {
    const q = region.quests[idx];
    const solved = state.solvedQuests.has(q.id);
    tab.classList.toggle("active", idx === state.activeQuestIdx);
    tab.classList.toggle("solved", solved);
    document.getElementById(`qtab-status-${idx}`).textContent = solved ? "획득 완료 ✓" : "미해결";
  });

  const quest = region.quests[state.activeQuestIdx];
  const isSolved = state.solvedQuests.has(quest.id);

  quizCategoryPill.textContent = `${quest.type} 문제`;
  quizQuestionText.textContent = quest.question;
  quizOptionsEl.innerHTML = "";
  quizFeedback.classList.add("hidden");
  rewardPreview.classList.add("hidden");

  quest.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span>${optText}</span>`;

    if (isSolved && idx === quest.answer) {
      btn.classList.add("correct");
    }

    btn.addEventListener("click", () => handleAnswer(idx, btn));
    quizOptionsEl.appendChild(btn);
  });

  if (isSolved) {
    showFeedback(true, quest, false);
  }
}

function handleAnswer(selectedIdx, clickedBtn) {
  const region = getRegionById(state.activeRegionId);
  const quest = region.quests[state.activeQuestIdx];
  const isCorrect = selectedIdx === quest.answer;

  if (isCorrect) {
    const firstTime = !state.solvedQuests.has(quest.id);
    state.solvedQuests.add(quest.id);
    state.collectedFoods.add(quest.food.id);

    let feedbackInfo = { gained: 0, comboBonus: 0, isOneShot: false };
    if (firstTime) {
      const wrongBefore = state.questAttempts[quest.id] || 0;
      const basePoints =
        wrongBefore === 0 ? 150 : wrongBefore === 1 ? 100 : wrongBefore === 2 ? 50 : 20;
      let comboBonus = 0;

      if (wrongBefore === 0) {
        state.firstTryQuests.add(quest.id);
        state.combo += 1;
        state.maxCombo = Math.max(state.maxCombo, state.combo);
        comboBonus = Math.min((state.combo - 1) * 20, 100);
        feedbackInfo.isOneShot = true;
      } else {
        state.combo = 0;
      }

      const gained = basePoints + comboBonus;
      state.score += gained;
      feedbackInfo.gained = gained;
      feedbackInfo.comboBonus = comboBonus;
      playTone("correct");
    }

    document.querySelectorAll(".option-btn").forEach((b, i) => {
      b.classList.remove("wrong");
      if (i === quest.answer) b.classList.add("correct");
    });

    showFeedback(true, quest, firstTime, feedbackInfo);
    renderPins();
    updateHUD();
    updateArrivalBanner(region);
    saveProgress();

    // Refresh quest tab status
    document.querySelectorAll(".quest-tab").forEach((tab, idx) => {
      const q = region.quests[idx];
      const solved = state.solvedQuests.has(q.id);
      tab.classList.toggle("solved", solved);
      document.getElementById(`qtab-status-${idx}`).textContent = solved ? "획득 완료 ✓" : "미해결";
    });
  } else {
    if (state.solvedQuests.has(quest.id)) return;
    playTone("wrong");
    clickedBtn.classList.add("wrong");
    state.questAttempts[quest.id] = (state.questAttempts[quest.id] || 0) + 1;
    state.wrongCount += 1;
    state.combo = 0;
    state.score = Math.max(0, state.score - 20);
    if (state.mode === "timeattack") {
      state.remainingSeconds = Math.max(0, state.remainingSeconds - 5);
      state.penaltySeconds += 5;
    }
    updateHUD();
    saveProgress();
    showFeedback(false, quest, false);

    if (state.mode === "timeattack" && state.remainingSeconds <= 0) {
      finishGame("timeout");
    }
  }
}

function showFeedback(isCorrect, quest, isFirstTime, info = {}) {
  quizFeedback.classList.remove("hidden", "success", "error");
  if (isCorrect) {
    quizFeedback.classList.add("success");
    if (isFirstTime) {
      if (info.isOneShot) {
        const comboText = info.comboBonus > 0 ? ` (🔥 ${state.combo}콤보 +${info.comboBonus})` : "";
        feedbackHeader.textContent = `🎯 원샷 정답! +${info.gained}점${comboText}`;
      } else {
        feedbackHeader.textContent = `🎉 정답입니다! (+${info.gained}점)`;
      }
    } else {
      feedbackHeader.textContent = "✅ 이미 해결한 문제입니다!";
    }
    feedbackExplain.textContent = quest.explain;

    rewardImg.src = quest.food.img;
    rewardName.textContent = quest.food.name;
    rewardCat.textContent = `분류: ${CATEGORY_LABELS[quest.food.category]} · ${quest.food.regionName}`;
    rewardPreview.classList.remove("hidden");
  } else {
    quizFeedback.classList.add("error");
    const timePenaltyText = state.mode === "timeattack" ? ", -5초" : "";
    feedbackHeader.textContent = `앗! 오답 (-20점${timePenaltyText}) · 콤보 초기화`;
    feedbackExplain.textContent = "지리적 조건이나 지역의 특징을 떠올려 다른 보기를 선택해 보세요!";
    rewardPreview.classList.add("hidden");
  }
}

document.querySelectorAll(".quest-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    state.activeQuestIdx = Number(tab.dataset.qidx);
    renderQuestView();
  });
});

btnEnterRegion.addEventListener("click", () => {
  if (state.nearbyRegionId) openRegionQuiz(state.nearbyRegionId);
});

document.getElementById("btn-close-quiz").addEventListener("click", () => {
  quizModal.classList.add("hidden");
});

// Bapsang (Dining Table) Builder Logic
const bapsangModal = document.getElementById("bapsang-modal");
const inventoryGrid = document.getElementById("inventory-grid");
const invCountEl = document.getElementById("inv-count");
const bapsangTitleEl = document.getElementById("bapsang-title");
const bapsangScoreEl = document.getElementById("bapsang-score");
const bapsangCommentEl = document.getElementById("bapsang-comment");

function openBapsangModal() {
  renderBapsangSlots();
  renderInventory();
  evaluateBapsang();
  bapsangModal.classList.remove("hidden");
}

function renderBapsangSlots() {
  const slotLabels = {
    side: "🥬 반찬·김치",
    dessert: "🍵 후식·차",
    main1: "🍖 주반찬 1",
    main2: "🐟 주반찬 2",
    rice: "🍚 밥·주식",
    soup: "🍲 국·찌개"
  };

  document.querySelectorAll(".table-slot").forEach(slotEl => {
    const slotKey = slotEl.dataset.slot;
    const foodId = state.table[slotKey];
    const food = foodId ? getFoodById(foodId) : null;

    if (food) {
      slotEl.classList.add("filled");
      slotEl.innerHTML = `
        <img src="${food.img}" alt="${food.name}" />
        <span class="slot-food-tag">${food.name}</span>
      `;
    } else {
      slotEl.classList.remove("filled");
      slotEl.innerHTML = `<span class="slot-placeholder">${slotLabels[slotKey]}</span>`;
    }
  });
}

// Click slot to clear it
document.querySelectorAll(".table-slot").forEach(slotEl => {
  slotEl.addEventListener("click", () => {
    const slotKey = slotEl.dataset.slot;
    if (state.table[slotKey]) {
      state.table[slotKey] = null;
      playTone("place");
      renderBapsangSlots();
      renderInventory();
      evaluateBapsang();
      updateHUD();
      saveProgress();
    }
  });
});

function placeFoodOnTable(food) {
  let targetSlot = null;
  if (food.category === "rice") targetSlot = "rice";
  else if (food.category === "soup") targetSlot = "soup";
  else if (food.category === "side") targetSlot = "side";
  else if (food.category === "dessert") targetSlot = "dessert";
  else if (food.category === "main") {
    if (!state.table.main1 || state.table.main1 === food.id) targetSlot = "main1";
    else if (!state.table.main2 || state.table.main2 === food.id) targetSlot = "main2";
    else targetSlot = "main1";
  }

  if (!targetSlot) return;

  // Prevent duplicate on main1 & main2
  if (targetSlot === "main1" && state.table.main2 === food.id) state.table.main2 = null;
  if (targetSlot === "main2" && state.table.main1 === food.id) state.table.main1 = null;

  state.table[targetSlot] = food.id;
  const filledCount = Object.values(state.table).filter(Boolean).length;
  playTone(filledCount === 6 ? "complete" : "place");
  renderBapsangSlots();
  renderInventory();
  evaluateBapsang();
  updateHUD();
  saveProgress();
}

function renderInventory() {
  const allFoods = getAllFoods();
  invCountEl.textContent = state.collectedFoods.size;

  const placedIds = new Set(Object.values(state.table).filter(Boolean));
  const filtered = allFoods.filter(f => {
    if (state.activeFilter === "all") return true;
    return f.category === state.activeFilter;
  });

  // Sort collected first
  filtered.sort((a, b) => {
    const aHas = state.collectedFoods.has(a.id) ? 1 : 0;
    const bHas = state.collectedFoods.has(b.id) ? 1 : 0;
    return bHas - aHas;
  });

  inventoryGrid.innerHTML = "";
  filtered.forEach(food => {
    const unlocked = state.collectedFoods.has(food.id);
    const onTable = placedIds.has(food.id);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "inv-item";
    if (!unlocked) btn.classList.add("locked");
    if (onTable) btn.classList.add("on-table");

    btn.innerHTML = `
      <img src="${food.img}" alt="${unlocked ? food.name : '미획득'}" />
      <span class="inv-item-name">${unlocked ? food.name : "???"}</span>
      <span class="inv-item-meta">${food.regionName} · ${CATEGORY_LABELS[food.category]}</span>
    `;

    if (unlocked) {
      btn.addEventListener("click", () => placeFoodOnTable(food));
    }
    inventoryGrid.appendChild(btn);
  });
}

document.querySelectorAll(".filter-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    state.activeFilter = chip.dataset.cat;
    renderInventory();
  });
});

function evaluateBapsang() {
  const placed = Object.values(state.table).filter(Boolean).map(getFoodById).filter(Boolean);
  if (placed.length === 0) {
    bapsangTitleEl.textContent = "아직 차려지지 않은 소반";
    bapsangScoreEl.textContent = "0점";
    bapsangCommentEl.textContent = "퀴즈를 풀어 특산물을 모은 뒤, 오른쪽 목록에서 음식을 눌러 밥상에 올려보세요!";
    return { title: "아직 차려지지 않은 소반", total: 0 };
  }

  const baseScore = placed.length * 100;
  const uniqueRegions = new Set(placed.map(f => f.regionName)).size;
  const diversityBonus = uniqueRegions * 50;
  const fullTableBonus = placed.length === 6 ? 200 : 0;
  const total = baseScore + diversityBonus + fullTableBonus;

  let title = "정성 가득 팔도 소반";
  let comment = `${uniqueRegions}개 지역의 특산물이 어우러진 맛있는 한 상이에요!`;

  if (placed.length === 6 && uniqueRegions >= 5) {
    title = "👑 조선 팔도 임금님 수라상";
    comment = "밥·국·주반찬·반찬·후식의 완벽한 조화! 전국 팔도의 지리와 맛을 모두 담아낸 최고의 밥상입니다.";
  } else if (placed.length === 6) {
    title = "✨ 균형 잡힌 6첩 반상";
    comment = "모든 그릇을 빈틈없이 채웠어요! 더 다양한 지역의 특산물을 섞으면 '임금님 수라상'에 도전할 수 있어요.";
  } else if (placed.some(f => f.id.includes("jeju")) && placed.some(f => f.id.includes("gangneung") || f.id.includes("busan") || f.id.includes("yeongdeok"))) {
    title = "🌊 산과 바다를 품은 미식상";
    comment = "동해·남해·제주의 바다와 육지 특산물이 멋지게 어우러졌습니다. 빈 칸도 마저 채워보세요!";
  } else if (placed.length >= 3) {
    title = "🥢 든든한 지역 탐험 밥상";
    comment = `지금까지 ${placed.length}가지 특산물을 올렸어요. 6칸을 모두 채우면 보너스 +200점을 받습니다!`;
  }

  bapsangTitleEl.textContent = title;
  bapsangScoreEl.textContent = `${total}점`;
  bapsangCommentEl.textContent = comment;

  return { title, total };
}

function computeFinalSummary() {
  const bapsangEval = evaluateBapsang();
  const filledCount = Object.values(state.table).filter(Boolean).length;
  const isAllCleared = state.solvedQuests.size === 20 && filledCount === 6;
  const timeBonus = state.mode === "timeattack" && isAllCleared ? state.remainingSeconds * 2 : 0;
  const totalScore = state.score + bapsangEval.total + timeBonus;
  const accuracy =
    state.solvedQuests.size > 0
      ? Math.round((state.firstTryQuests.size / state.solvedQuests.size) * 100)
      : 0;

  let rank = "C";
  let rankTitle = "새내기 여행자";
  let rankClass = "rank-c";
  if (totalScore >= 4000) {
    rank = "S+";
    rankTitle = "전설의 미식가";
    rankClass = "rank-splus";
  } else if (totalScore >= 3200) {
    rank = "S";
    rankTitle = "팔도 대장금";
    rankClass = "rank-s";
  } else if (totalScore >= 2400) {
    rank = "A";
    rankTitle = "조선 미식가";
    rankClass = "rank-a";
  } else if (totalScore >= 1500) {
    rank = "B";
    rankTitle = "열정 탐험가";
    rankClass = "rank-b";
  }

  return {
    bapsangTitle: bapsangEval.title,
    bapsangScore: bapsangEval.total,
    quizScore: state.score,
    timeBonus,
    totalScore,
    accuracy,
    rank,
    rankTitle,
    rankClass,
    modeLabel: state.mode === "timeattack" ? "5분 타임어택" : "자유 스피드런",
    solvedText: `${state.solvedQuests.size}/20`,
    elapsedText: formatTime(state.elapsedSeconds)
  };
}

// Export Bapsang Certificate PNG via HTML5 Canvas
async function exportBapsangPng(customName) {
  const nameFromInput = document.getElementById("student-name-input").value.trim();
  const studentName = (customName || nameFromInput || state.studentName || "팔도 탐험가").trim();
  const summary = computeFinalSummary();

  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 840;
  const ctx = canvas.getContext("2d");

  // Hanji background
  ctx.fillStyle = "#FBF6EC";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Decorative border
  ctx.strokeStyle = "#C99738";
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Rank Badge on top right
  ctx.fillStyle = summary.rank.startsWith("S") ? "#C85A32" : "#3A6B4C";
  ctx.beginPath();
  ctx.roundRect(840, 44, 110, 64, 16);
  ctx.fill();
  ctx.fillStyle = "#FFF";
  ctx.textAlign = "center";
  ctx.font = "bold 32px 'Noto Sans KR', sans-serif";
  ctx.fillText(`${summary.rank}등급`, 895, 88);

  // Header text
  ctx.fillStyle = "#2D251E";
  ctx.textAlign = "center";
  ctx.font = "bold 32px 'Noto Sans KR', sans-serif";
  ctx.fillText("팔도 맛 기행 : 나의 특산물 밥상 성적표", 470, 74);

  ctx.fillStyle = "#3A6B4C";
  ctx.font = "bold 20px 'Noto Sans KR', sans-serif";
  ctx.fillText(
    `${studentName}  |  ${summary.bapsangTitle}  |  최종 ${summary.totalScore}점`,
    470,
    112
  );

  // Helper to load image
  const loadImg = src => new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });

  try {
    const tableImg = await loadImg("assets/bapsang_table.jpg");
    const tx = 140, ty = 135, tw = 720, th = 540;
    ctx.drawImage(tableImg, tx, ty, tw, th);

    const slotCoords = {
      side:    { x: 0.37, y: 0.31, size: 120 },
      dessert: { x: 0.63, y: 0.31, size: 120 },
      main1:   { x: 0.34, y: 0.50, size: 140 },
      main2:   { x: 0.66, y: 0.50, size: 140 },
      rice:    { x: 0.38, y: 0.68, size: 132 },
      soup:    { x: 0.62, y: 0.68, size: 132 }
    };

    for (const [slotKey, coord] of Object.entries(slotCoords)) {
      const foodId = state.table[slotKey];
      if (!foodId) continue;
      const food = getFoodById(foodId);
      if (!food) continue;
      const fImg = await loadImg(food.img);
      const cx = tx + tw * coord.x;
      const cy = ty + th * coord.y;
      ctx.drawImage(fImg, cx - coord.size / 2, cy - coord.size / 2, coord.size, coord.size);

      // Food label pill
      ctx.fillStyle = "rgba(45, 37, 30, 0.85)";
      ctx.font = "bold 14px 'Noto Sans KR', sans-serif";
      const labelW = ctx.measureText(food.name).width + 18;
      ctx.beginPath();
      ctx.roundRect(cx - labelW / 2, cy + coord.size / 2 - 8, labelW, 24, 12);
      ctx.fill();
      ctx.fillStyle = "#FFF";
      ctx.fillText(food.name, cx, cy + coord.size / 2 + 9);
    }

    // Footer stats
    ctx.fillStyle = "#2D251E";
    ctx.font = "bold 18px 'Noto Sans KR', sans-serif";
    ctx.fillText(
      `모드: ${summary.modeLabel}  ·  퀴즈 ${summary.solvedText}  ·  원샷 정확도 ${summary.accuracy}%  ·  최대 ${state.maxCombo}콤보  ·  시간 ${summary.elapsedText}`,
      500,
      722
    );
    ctx.fillStyle = "#685B4E";
    ctx.font = "500 16px 'Noto Sans KR', sans-serif";
    ctx.fillText(
      `탐험 ${summary.quizScore}점 + 밥상 ${summary.bapsangScore}점 + 시간보너스 ${summary.timeBonus}점 = 총 ${summary.totalScore}점 (${summary.rank} · ${summary.rankTitle})`,
      500,
      754
    );
    ctx.font = "500 14px 'Noto Sans KR', sans-serif";
    ctx.fillText("중학교 1학년 사회·지리 수업용 게임 앱 [팔도 맛 기행]", 500, 786);

    const link = document.createElement("a");
    link.download = `팔도밥상_${studentName}_${summary.rank}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (err) {
    alert("인증샷을 저장하는 중 오류가 발생했습니다.");
  }
}

document.getElementById("btn-save-bapsang").addEventListener("click", () => exportBapsangPng());
document.getElementById("btn-open-result").addEventListener("click", () => {
  bapsangModal.classList.add("hidden");
  finishGame("manual");
});

document.getElementById("btn-open-bapsang").addEventListener("click", openBapsangModal);
document.getElementById("btn-close-bapsang").addEventListener("click", () => {
  bapsangModal.classList.add("hidden");
});

// Encyclopedia (도감) Modal
const dexModal = document.getElementById("dex-modal");
const dexGrid = document.getElementById("dex-grid");

document.getElementById("btn-open-dex").addEventListener("click", () => {
  dexGrid.innerHTML = "";
  getAllFoods().forEach(food => {
    const unlocked = state.collectedFoods.has(food.id);
    const card = document.createElement("div");
    card.className = `dex-item ${unlocked ? "" : "locked"}`;
    card.innerHTML = `
      <img src="${food.img}" alt="${unlocked ? food.name : '미해결'}" />
      <div>
        <span class="dex-region">${food.regionName} · ${CATEGORY_LABELS[food.category]}</span>
        <h4>${unlocked ? food.name : "아직 발견하지 못한 특산물"}</h4>
        <p class="dex-explain">${unlocked ? food.explain : "해당 지역을 탐험하고 퀴즈를 풀면 지리·사회 설명과 함께 열립니다."}</p>
      </div>
    `;
    dexGrid.appendChild(card);
  });
  dexModal.classList.remove("hidden");
});

document.getElementById("btn-close-dex").addEventListener("click", () => {
  dexModal.classList.add("hidden");
});

// Help & Sound Controls
const helpModal = document.getElementById("help-modal");
document.getElementById("btn-help").addEventListener("click", () => {
  helpModal.classList.remove("hidden");
});
document.getElementById("btn-close-help").addEventListener("click", () => {
  helpModal.classList.add("hidden");
});
document.getElementById("btn-start-play").addEventListener("click", () => {
  helpModal.classList.add("hidden");
});

const btnSound = document.getElementById("btn-sound");
btnSound.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  btnSound.textContent = state.soundEnabled ? "🔊" : "🔇";
});

// Start / Mode Selection & Result Modals
const startModal = document.getElementById("start-modal");
const startNameInput = document.getElementById("start-name-input");
const btnStartChallenge = document.getElementById("btn-start-challenge");
const btnResumeChallenge = document.getElementById("btn-resume-challenge");

const resultModal = document.getElementById("result-modal");
const resultNameInput = document.getElementById("result-name-input");
const btnSubmitSheet = document.getElementById("btn-submit-sheet");
const sheetSubmitStatus = document.getElementById("sheet-submit-status");

function syncNameInputs(name) {
  state.studentName = name;
  startNameInput.value = name;
  document.getElementById("student-name-input").value = name;
  resultNameInput.value = name;
}

document.querySelectorAll("#mode-options .mode-card").forEach(card => {
  card.addEventListener("click", () => {
    document.querySelectorAll("#mode-options .mode-card").forEach(c => c.classList.remove("selected"));
    card.classList.add("selected");
    const radio = card.querySelector("input[type='radio']");
    if (radio) radio.checked = true;
  });
});

function getSelectedMode() {
  const checked = document.querySelector("input[name='game-mode']:checked");
  return checked ? checked.value : "timeattack";
}

function resetGameData(mode, studentName) {
  state.player = { x: 42, y: 28, facingLeft: false };
  state.autoTarget = null;
  state.keys = { up: false, down: false, left: false, right: false };
  state.solvedQuests = new Set();
  state.collectedFoods = new Set();
  state.score = 0;
  state.nearbyRegionId = null;
  state.activeRegionId = null;
  state.activeQuestIdx = 0;
  state.table = {
    rice: null,
    soup: null,
    main1: null,
    main2: null,
    side: null,
    dessert: null
  };
  state.mode = mode;
  state.gameStarted = true;
  state.gameFinished = false;
  state.elapsedSeconds = 0;
  state.remainingSeconds = TIME_ATTACK_LIMIT;
  state.penaltySeconds = 0;
  state.combo = 0;
  state.maxCombo = 0;
  state.questAttempts = {};
  state.firstTryQuests = new Set();
  state.wrongCount = 0;
  state.sheetSubmitted = false;
  syncNameInputs(studentName);

  updateArrivalBanner(null);
  renderPins();
  updateHUD();
  saveProgress();
}

btnStartChallenge.addEventListener("click", () => {
  const name = startNameInput.value.trim();
  const mode = getSelectedMode();
  resetGameData(mode, name);
  startModal.classList.add("hidden");
  playTone("open");
});

btnResumeChallenge.addEventListener("click", () => {
  const name = startNameInput.value.trim();
  if (name) syncNameInputs(name);
  state.gameStarted = true;
  startModal.classList.add("hidden");
  updateHUD();
});

function openStartModal(allowResume = false) {
  startNameInput.value = state.studentName || "";
  document.querySelectorAll("#mode-options .mode-card").forEach(card => {
    const isTarget = card.dataset.mode === state.mode;
    card.classList.toggle("selected", isTarget);
    const radio = card.querySelector("input[type='radio']");
    if (radio) radio.checked = isTarget;
  });
  btnResumeChallenge.classList.toggle("hidden", !allowResume);
  startModal.classList.remove("hidden");
}

function finishGame(reason = "manual") {
  if (reason === "timeout") {
    state.gameFinished = true;
    playTone("complete");
  }
  saveProgress();

  // Close other modals cleanly
  quizModal.classList.add("hidden");
  bapsangModal.classList.add("hidden");
  dexModal.classList.add("hidden");
  helpModal.classList.add("hidden");

  const summary = computeFinalSummary();
  document.getElementById("result-reason-tag").textContent =
    reason === "timeout" ? "⏰ 5분 타임어택 종료!" : "🏁 탐험 성적표";

  const rankBadge = document.getElementById("result-rank-badge");
  rankBadge.textContent = summary.rank;
  rankBadge.className = `rank-badge ${summary.rankClass}`;

  document.getElementById("result-rank-title").textContent = summary.rankTitle;
  document.getElementById("result-meta").textContent = `${state.studentName || "팔도 탐험가"} · ${summary.modeLabel}`;
  document.getElementById("result-total-score").textContent = `${summary.totalScore}점`;

  document.getElementById("res-quiz-score").textContent = `${summary.quizScore}점`;
  document.getElementById("res-bapsang-score").textContent = `${summary.bapsangScore}점`;
  document.getElementById("res-time-bonus").textContent = `+${summary.timeBonus}점`;
  document.getElementById("res-solved").textContent = summary.solvedText;
  document.getElementById("res-accuracy").textContent = `${summary.accuracy}%`;
  document.getElementById("res-max-combo").textContent = `${state.maxCombo}콤보`;
  document.getElementById("res-elapsed").textContent = summary.elapsedText;
  document.getElementById("res-bapsang-title").textContent = summary.bapsangTitle;

  resultNameInput.value = state.studentName || document.getElementById("student-name-input").value.trim();

  if (state.sheetSubmitted) {
    btnSubmitSheet.disabled = true;
    btnSubmitSheet.textContent = "✅ 기록 제출 완료";
    sheetSubmitStatus.textContent = "구글 시트에 기록이 이미 제출되었습니다!";
    sheetSubmitStatus.className = "sheet-status success";
  } else {
    btnSubmitSheet.disabled = false;
    btnSubmitSheet.textContent = "📊 구글 시트에 기록 제출";
    sheetSubmitStatus.textContent = "제출 버튼을 누르면 선생님 구글 시트에 내 점수와 기록이 저장됩니다.";
    sheetSubmitStatus.className = "sheet-status";
  }

  resultModal.classList.remove("hidden");
}

function getGoogleSheetUrl() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("sheet");
  if (fromQuery) return fromQuery.trim();
  if (window.PALDO_CONFIG && window.PALDO_CONFIG.GOOGLE_SHEET_WEBAPP_URL) {
    return window.PALDO_CONFIG.GOOGLE_SHEET_WEBAPP_URL.trim();
  }
  return "";
}

async function submitToGoogleSheet() {
  const name = resultNameInput.value.trim();
  if (!name) {
    sheetSubmitStatus.textContent = "먼저 학번과 이름을 입력해 주세요!";
    sheetSubmitStatus.className = "sheet-status error";
    resultNameInput.focus();
    return;
  }
  syncNameInputs(name);

  const webAppUrl = getGoogleSheetUrl();
  if (!webAppUrl) {
    sheetSubmitStatus.textContent =
      "구글 시트 웹 앱 URL이 아직 설정되지 않았습니다. (config.js의 GOOGLE_SHEET_WEBAPP_URL 확인)";
    sheetSubmitStatus.className = "sheet-status error";
    return;
  }

  const summary = computeFinalSummary();
  const payload = {
    studentName: name,
    modeLabel: summary.modeLabel,
    rank: summary.rank,
    totalScore: summary.totalScore,
    quizScore: summary.quizScore,
    bapsangScore: summary.bapsangScore,
    timeBonus: summary.timeBonus,
    solvedText: summary.solvedText,
    accuracy: summary.accuracy,
    maxCombo: state.maxCombo,
    elapsedText: summary.elapsedText,
    bapsangTitle: summary.bapsangTitle
  };

  btnSubmitSheet.disabled = true;
  btnSubmitSheet.textContent = "전송 중...";
  sheetSubmitStatus.textContent = "구글 시트로 기록을 보내고 있습니다...";
  sheetSubmitStatus.className = "sheet-status";

  try {
    await fetch(webAppUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });

    state.sheetSubmitted = true;
    saveProgress();
    playTone("complete");
    btnSubmitSheet.textContent = "✅ 기록 제출 완료";
    sheetSubmitStatus.textContent = `${name} 학생의 기록(${summary.totalScore}점, ${summary.rank}등급)이 구글 시트에 제출되었습니다!`;
    sheetSubmitStatus.className = "sheet-status success";
  } catch (err) {
    btnSubmitSheet.disabled = false;
    btnSubmitSheet.textContent = "📊 구글 시트에 기록 제출";
    sheetSubmitStatus.textContent = "전송 중 네트워크 오류가 발생했습니다. 잠시 후 다시 눌러주세요.";
    sheetSubmitStatus.className = "sheet-status error";
  }
}

btnSubmitSheet.addEventListener("click", submitToGoogleSheet);
document.getElementById("btn-save-result-png").addEventListener("click", () => {
  exportBapsangPng(resultNameInput.value.trim());
});
document.getElementById("btn-close-result").addEventListener("click", () => {
  resultModal.classList.add("hidden");
});
document.getElementById("btn-finish-game").addEventListener("click", () => finishGame("manual"));
document.getElementById("btn-restart-game").addEventListener("click", () => openStartModal(true));
document.getElementById("btn-result-restart").addEventListener("click", () => {
  resultModal.classList.add("hidden");
  openStartModal(false);
});

// 1-second Timer Loop
setInterval(() => {
  if (!state.gameStarted || state.gameFinished) return;

  state.elapsedSeconds += 1;
  if (state.mode === "timeattack") {
    state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
    updateTimerHUD();
    if (state.remainingSeconds <= 0) {
      finishGame("timeout");
      return;
    }
  } else {
    updateTimerHUD();
  }

  if (state.elapsedSeconds % 5 === 0) {
    saveProgress();
  }
}, 1000);

// Close modals on backdrop click
[quizModal, bapsangModal, dexModal, helpModal, resultModal].forEach(modal => {
  modal.addEventListener("click", e => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});

// Initialize
const hasSaved = loadProgress();
renderPins();
updateHUD();
if (hasSaved && state.gameStarted && !state.gameFinished) {
  syncNameInputs(state.studentName);
  openStartModal(true);
} else {
  openStartModal(false);
}
requestAnimationFrame(gameLoop);
