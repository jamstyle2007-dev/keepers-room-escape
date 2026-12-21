// Deterministic screenshot states, reached with ?shot=room|start|keypad|
// escape. Each one is a state a player can genuinely reach by playing:
// mid-escape with a full inventory, the title, the keypad close-up, and
// the dawn escape. They exist so the entry's screenshots are real renders
// of the real game, framed the same way every time.

import { state } from "./state.js";
import { renderInventory } from "./inventory.js";
import { renderRoom, say } from "./puzzles.js";
import { openModal } from "./modals.js";

function midGame() {
  state.started = true;
  state.seconds = 214;
  state.clicks = 23;
  state.inventory = ["tinyKey", "screwdriver", "note", "crank", "ironKey"];
  state.selected = "ironKey";
  Object.assign(state.flags, {
    plantSearched: true, drawerOpen: true, noteRead: true,
    ventOpen: true, orreryTurned: true, clockSeen: true, paintingSeen: true,
  });
}

export function applyShot(name) {
  if (!name) return false;
  document.getElementById("startOverlay").classList.add("hidden");
  if (name === "start") {
    document.getElementById("startOverlay").classList.remove("hidden");
    renderInventory();
    renderRoom();
    say("The keeper locked you in “for your own good”. Dawn is coming. Get out.");
  } else if (name === "room") {
    midGame();
    renderInventory();
    renderRoom();
    say("The iron key is yours. Three locks on the door — padlock, keypad, dials. 🔑");
  } else if (name === "keypad") {
    midGame();
    state.locks.padlock = true;
    state.keypadEntry = "07";
    renderInventory();
    renderRoom();
    say("Lock 1 is open. The keypad wants a time of day — the clock stopped at 7:25.");
    openModal("keypadModal");
  } else if (name === "escape") {
    midGame();
    state.locks = { padlock: true, keypad: true, dials: true };
    state.dials = ["☾", "≋", "★"];
    state.escaped = true;
    state.seconds = 372;
    state.hintsUsed = 1;
    renderInventory();
    renderRoom();
    say("Out. Dawn, sea air, freedom. ☀");
    document.getElementById("escapeStats").textContent =
      "Out in 06:12, with 1 hint and 23 clicks. The keeper never woke.";
    document.getElementById("escapeOverlay").classList.remove("hidden");
  } else {
    return false;
  }
  const mm = String(Math.floor(state.seconds / 60)).padStart(2, "0");
  const ss = String(state.seconds % 60).padStart(2, "0");
  document.getElementById("clockHud").textContent = `${mm}:${ss}`;
  return true;
}
