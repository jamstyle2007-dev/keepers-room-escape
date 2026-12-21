// Boot and wiring for The Keeper's Room: hotspots, HUD buttons, the room
// timer, the idle nudge, and the start / escape overlays.

import { state, resetState, nextHint, nudgeTarget } from "./state.js";
import { renderInventory, setNoteReader } from "./inventory.js";
import { handleAction, renderRoom, say, setModalOpener, setEscapeHandler } from "./puzzles.js";
import { initModals, openModal } from "./modals.js";
import { applyShot } from "./shots.js";
import { sfx, toggleMute } from "./audio.js";

const $ = (id) => document.getElementById(id);

function fmt(seconds) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function begin() {
  resetState();
  state.started = true;
  $("startOverlay").classList.add("hidden");
  $("escapeOverlay").classList.add("hidden");
  $("clockHud").textContent = "00:00";
  renderInventory();
  renderRoom();
  say("The keeper locked you in “for your own good”. Dawn is coming. Search the room.");
  sfx.click();
}

function showEscape() {
  $("escapeStats").textContent =
    `Out in ${fmt(state.seconds)}, with ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"} ` +
    `and ${state.clicks} clicks. The keeper never woke.`;
  setTimeout(() => $("escapeOverlay").classList.remove("hidden"), 650);
}

function tick() {
  if (!state.started || state.escaped) return;
  state.seconds += 1;
  state.idleSeconds += 1;
  $("clockHud").textContent = fmt(state.seconds);
  // A hint only once the room has stalled: after 45 quiet seconds the
  // next useful thing breathes, gently, until it is clicked.
  if (state.idleSeconds === 45) {
    const target = nudgeTarget();
    const el = target && document.querySelector(`[data-act="${target}"]`);
    if (el) el.classList.add("nudge");
  }
}

function init() {
  initModals();
  setModalOpener(openModal);
  setEscapeHandler(showEscape);
  setNoteReader(() => { state.flags.noteRead = true; openModal("noteModal"); });

  document.querySelectorAll(".hot").forEach((el) => {
    el.addEventListener("click", () => handleAction(el.dataset.act));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleAction(el.dataset.act); }
    });
  });

  $("beginBtn").addEventListener("click", begin);
  $("againBtn").addEventListener("click", begin);
  $("helpBtn").addEventListener("click", () => openModal("helpModal"));
  $("soundBtn").addEventListener("click", (e) => {
    e.currentTarget.textContent = toggleMute() ? "🔇" : "🔊";
  });
  $("hintBtn").addEventListener("click", () => {
    if (!state.started || state.escaped) return;
    sfx.click();
    say(`💡 ${nextHint()}`);
  });

  setInterval(tick, 1000);
  renderInventory();
  renderRoom();

  const shot = new URLSearchParams(location.search).get("shot");
  if (!applyShot(shot)) {
    say("The keeper locked you in “for your own good”. Dawn is coming. Get out.");
  }
}

init();
