// ===========================
// DATA + LOCALSTORAGE
// ===========================
let age    = parseInt(localStorage.getItem("age"))        || 0;
let hunger = parseFloat(localStorage.getItem("hunger"))   || 100;
let energy = parseFloat(localStorage.getItem("energy"))   || 100;
let fun    = parseFloat(localStorage.getItem("fun"))      || 100;
let alive  = localStorage.getItem("alive") !== "false";

let currentOutfit    = localStorage.getItem("outfit") || "outfit5";
let aimTrainerActive = false;

const outfits = {
  outfit1: "batmanfit.gif",
  outfit2: "flashfit.gif",
  outfit3: "monkey.gif",
  outfit4: "jokerfit.gif",
  outfit5: "base.gif",
  outfit6: "shenronfit.gif"
};

// ===========================
// ELEMENTS
// ===========================
const pet          = document.getElementById("pet");
const deadBadge    = document.getElementById("deadBadge");
const hungerBar    = document.getElementById("hunger");
const energyBar    = document.getElementById("energy");
const funBar       = document.getElementById("fun");
const hungerVal    = document.getElementById("hungerVal");
const energyVal    = document.getElementById("energyVal");
const funVal       = document.getElementById("funVal");
const ageText      = document.getElementById("age");
const stageText    = document.getElementById("stage");
const statusText   = document.getElementById("status");
const buttonsBox   = document.getElementById("buttons");
const resetBtn     = document.querySelector(".btn-reset");
const bgMusic      = document.getElementById("bgMusic");
const muteBtn      = document.getElementById("muteBtn");
const closetOverlay = document.getElementById("closetOverlay");
const openClosetBtn = document.getElementById("openClosetBtn");

// ===========================
// BACKGROUND MUSIC
// ===========================
document.addEventListener("click", () => {
  bgMusic.volume = 0.25;
  bgMusic.play().catch(() => {});
}, { once: true });

muteBtn.addEventListener("click", () => {
  bgMusic.muted = !bgMusic.muted;
  muteBtn.textContent = bgMusic.muted ? "🔇" : "🔊";
  // Tailwind class swap for muted colour
  muteBtn.classList.toggle("bg-[#9e9e9e]", bgMusic.muted);
  muteBtn.classList.toggle("bg-[#1a1a1a]", !bgMusic.muted);
});

// ===========================
// STAGES
// ===========================
function getStage() {
  if (!alive) return "Resting in peace";
  if (age < 1)  return "newborn";
  if (age < 5)  return "Infant";
  if (age < 15) return "Baby";
  if (age < 30) return "Teen";
  if (age < 60) return "Adult";
  return "Elder";
}

// ===========================
// OUTFITS
// ===========================
function applyOutfit() {
  pet.style.opacity = 0;
  setTimeout(() => {
    pet.src = outfits[currentOutfit];
    pet.style.opacity = 1;
  }, 150);

  // Highlight selected outfit in the closet
  document.querySelectorAll(".closet-img").forEach(img => {
    const isSelected = img.dataset.outfit === currentOutfit;
    img.classList.toggle("border-[#ffd166]", isSelected);
    img.classList.toggle("shadow-[0_0_0_3px_rgba(255,209,102,0.5)]", isSelected);
    img.classList.toggle("border-white", !isSelected);
  });
}

function changeOutfit(outfitName) {
  if (!outfits[outfitName]) return;
  currentOutfit = outfitName;
  localStorage.setItem("outfit", outfitName);
  applyOutfit();
}

// ===========================
// UI UPDATE
// ===========================
function updateUI() {
  hunger = Math.max(0, Math.min(100, hunger));
  energy = Math.max(0, Math.min(100, energy));
  fun    = Math.max(0, Math.min(100, fun));

  hungerBar.style.width = hunger + "%";
  energyBar.style.width = energy + "%";
  funBar.style.width    = fun + "%";

  hungerVal.innerText = Math.round(hunger) + "%";
  energyVal.innerText = Math.round(energy) + "%";
  funVal.innerText    = Math.round(fun) + "%";

  ageText.innerText   = age;
  stageText.innerText = getStage();
}

// ===========================
// DEAD / ALIVE STATE
// ===========================
function setDeadState() {
  alive = false;
  localStorage.setItem("alive", "false");

  // Greyscale + dim the pet with Tailwind filter classes
  pet.classList.add("grayscale", "brightness-75");

  deadBadge.hidden = false;

  // Dim all buttons except reset
  document.querySelectorAll("#buttons button:not(.btn-reset)").forEach(btn => {
    btn.classList.add("opacity-40", "pointer-events-none");
  });

  // Pulse the reset button using the custom Tailwind animation
  resetBtn.classList.add("animate-btnpulse");

  if (aimTrainerActive) endAimTrainer();
  updateUI();
}

function clearDeadState() {
  pet.classList.remove("grayscale", "brightness-75");
  deadBadge.hidden = true;
  document.querySelectorAll("#buttons button:not(.btn-reset)").forEach(btn => {
    btn.classList.remove("opacity-40", "pointer-events-none");
  });
  resetBtn.classList.remove("animate-btnpulse");
}

// ===========================
// GAME TICK
// ===========================
function gameTick() {
  if (!alive) return;

  hunger -= 0.5;
  energy -= 0.5;
  fun    -= 0.3;

  if (hunger <= 0 || energy <= 0) {
    statusText.innerText = "yeah.... I died";
    setDeadState();
    return;
  }

  localStorage.setItem("hunger", hunger);
  localStorage.setItem("energy", energy);
  localStorage.setItem("fun", fun);

  updateUI();
}

// ===========================
// ACTIONS
// ===========================
function feed() {
  if (!alive) return;
  hunger = Math.min(100, hunger + 10);
  statusText.innerText = "Yummy! Thanks!";
  updateUI();
  localStorage.setItem("hunger", hunger);
}

function sleep() {
  if (!alive) return;
  energy = Math.min(100, energy + 10);
  statusText.innerText = "Feeling rested!";
  updateUI();
  localStorage.setItem("energy", energy);
}

// ===========================
// AIM TRAINER MINIGAME
// ===========================
let aimScore   = 0;
let aimTarget  = document.getElementById("target");
let aimTrainer = document.getElementById("aimTrainer");
let scoreDisplay = document.getElementById("scoreDisplay");
let aimSpeed, aimInterval;

function startAimTrainer() {
  if (aimTrainerActive) return;
  aimTrainerActive = true;
  aimTrainer.style.display = "block";
  aimScore = 0;
  aimSpeed = 1000;
  scoreDisplay.innerText = "Score: 0 / 10";
  moveTarget();
  aimInterval = setInterval(moveTarget, aimSpeed);
  aimTrainer.addEventListener("click", missClickHandler);
}

function endAimTrainer(message = "Aim Trainer Ended!") {
  clearInterval(aimInterval);
  aimTrainer.style.display = "none";
  scoreDisplay.innerText = "";
  statusText.innerText = message;
  aimTrainer.removeEventListener("click", missClickHandler);
  aimTrainerActive = false;
}

function moveTarget() {
  const maxX = aimTrainer.clientWidth  - aimTarget.clientWidth;
  const maxY = aimTrainer.clientHeight - aimTarget.clientHeight;
  aimTarget.style.left = (Math.random() * maxX) + "px";
  aimTarget.style.top  = (Math.random() * maxY) + "px";
}

aimTarget.addEventListener("click", (e) => {
  e.stopPropagation();
  aimScore++;
  scoreDisplay.innerText = `Score: ${aimScore} / 10`;

  if (aimScore % 2 === 0 && aimSpeed > 300) {
    aimSpeed -= 100;
    clearInterval(aimInterval);
    aimInterval = setInterval(moveTarget, aimSpeed);
  }

  hunger = Math.min(100, hunger + 5);
  energy = Math.min(100, energy + 5);
  fun    = Math.min(100, fun + 10);
  updateUI();

  if (aimScore >= 10) endAimTrainer("W's in the chat, you won!");
});

function missClickHandler(e) {
  if (e.target.id !== "target") {
    hunger = Math.max(0, hunger - 5);
    energy = Math.max(0, energy - 10);
    fun    = Math.max(0, fun - 5);
    updateUI();
    endAimTrainer("You snooze, you lose.");
  }
}

function play() {
  if (!alive) return;
  if (energy < 10) { statusText.innerText = "Can't you see I'm tired?"; return; }
  startAimTrainer();
  statusText.innerText = "Let's win";
}

// ===========================
// RESET
// ===========================
function resetGame() {
  localStorage.clear();
  location.reload();
}

// ===========================
// CLOSET
// ===========================
openClosetBtn.addEventListener("click", () => {
  closetOverlay.classList.remove("hidden");
  closetOverlay.classList.add("flex");
});

function closeCloset() {
  closetOverlay.classList.add("hidden");
  closetOverlay.classList.remove("flex");
}

closetOverlay.addEventListener("click", (e) => {
  if (e.target === closetOverlay) closeCloset();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCloset();
});

// ===========================
// RANDOM TIPS
// ===========================
const tips = [
  "Sleep when your energy is low!",
  "Feed me or I get grumpy!",
  "Playing uses energy, be careful!",
  "Get me a new fit, OG!",
  "Keep fun high to make me happy!",
  "Hunger too low? Feed me now!",
  "Don't forget, I always come back!",
  "I WANT TO LIVE, TAKE ME WITH YOU",
];

function randomTip() {
  if (!alive) return;
  statusText.innerText = tips[Math.floor(Math.random() * tips.length)];
  statusText.style.transform = "scale(1.1)";
  setTimeout(() => statusText.style.transform = "scale(1)", 300);
}

function scheduleTip() {
  const time = 10000 + Math.random() * 10000;
  setTimeout(() => { randomTip(); scheduleTip(); }, time);
}
scheduleTip();

// ===========================
// TIMERS
// ===========================
setInterval(gameTick, 4000);

setInterval(() => {
  if (!alive) return;
  age++;
  localStorage.setItem("age", age);
  updateUI();
}, 600000);

// ===========================
// INIT
// ===========================
applyOutfit();
updateUI();
if (!alive) setDeadState();