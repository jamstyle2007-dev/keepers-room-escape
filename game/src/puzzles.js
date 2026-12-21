// The puzzle chain and every clickable thing in the room.
//
// The chain, in order: a tiny key glints in the plant pot → it opens the
// desk drawer (screwdriver + the keeper's note) → the screwdriver opens
// the wall vent (a brass crank) → the crank turns the orrery, whose base
// pops open with the heavy iron key → the iron key opens Lock 1, the
// padlock. Lock 2, the keypad, wants the stopped clock's time, 07:25.
// Lock 3, the symbol dials, wants the painting's moon, wave, star.
// Every clue sits in plain sight from the first frame; nothing is hidden
// behind a pixel hunt, and no step can be done out of order or lost.

import { state, has, locksOpen, currentObjective, DIAL_ANSWER } from "./state.js";
import { giveItem, renderInventory, clearSelection } from "./inventory.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
let openModal = () => {};
let onEscape = () => {};
export function setModalOpener(fn) { openModal = fn; }
export function setEscapeHandler(fn) { onEscape = fn; }

export function say(text) {
  $("message").textContent = text;
  $("objective").textContent = currentObjective();
  $("lockCount").textContent = `${locksOpen() === 3 ? "🔓" : "🔒"} ${locksOpen()} / 3 locks`;
}

// Reflect the state in the SVG: open drawer, missing vent cover, popped
// orrery, sprung padlock, green lock labels, dial faces, lamp, door dawn.
export function renderRoom() {
  const f = state.flags;
  $("tinyKeyGlint").style.opacity = f.plantSearched ? "0" : "";
  $("drawerGap").setAttribute("opacity", f.drawerOpen ? "1" : "0");
  $("drawerFront").setAttribute("transform", f.drawerOpen ? "translate(0 16)" : "");
  $("drawerKeyhole").setAttribute("fill", f.drawerOpen ? "#8fe3a8" : "#d9a441");
  $("ventCover").style.opacity = f.ventOpen ? "0.18" : "1";
  $("ventSlats").style.opacity = f.ventOpen ? "0" : "1";
  $("ventScrews").style.opacity = f.ventOpen ? "0" : "1";
  $("orreryGap").setAttribute("opacity", f.orreryTurned ? "1" : "0");
  $("lampHalo").style.opacity = f.lampOn ? "1" : "0.08";
  $("padlockShackle").setAttribute("transform", state.locks.padlock ? "translate(16 -14) rotate(24 1052 214)" : "");
  for (const [id, open] of [["padlockState", state.locks.padlock],
                            ["keypadState", state.locks.keypad],
                            ["dialState", state.locks.dials]]) {
    const el = $(id);
    el.textContent = open ? "✓ OPEN" : "LOCKED";
    el.classList.toggle("open", open);
  }
  state.dials.forEach((sym, i) => { $(`dial${i}`).textContent = sym; });
  $("miniKeypad").textContent = state.locks.keypad ? "✓ OPEN" : "• • • •";
  $("doorOpening").setAttribute("opacity", state.escaped ? "1" : "0");
  say($("message").textContent);
}

function shakeDoor() {
  const g = $("doorGroup");
  g.classList.remove("shake");
  void g.getBoundingClientRect();
  g.classList.add("shake");
}

function unlock(which, message) {
  state.locks[which] = true;
  sfx.unlock();
  clearSelection();
  renderRoom();
  say(locksOpen() === 3
    ? `${message} That was the last one — the door handle, now!`
    : `${message} ${locksOpen()} of 3 locks open.`);
}

// Using an item on the wrong thing still answers, in character, so the
// player learns the room instead of hitting a silent wall.
function wrongUse(targetName) {
  sfx.denied();
  say(`The ${targetName} does not want that. Think about what it is for.`);
}

const actions = {
  plant() {
    if (state.flags.plantSearched) return say("Just soil and a very smug fern now.");
    state.flags.plantSearched = true;
    sfx.search();
    giveItem("tinyKey");
    renderRoom();
    say("Buried in the plant pot: a tiny brass key, still warm from the lamp. 🗝️");
  },

  drawer() {
    if (state.flags.drawerOpen) return say("The drawer is open and empty. The note said it all.");
    if (!has("tinyKey")) { sfx.denied(); return say("Locked. A tiny keyhole, for a tiny key. Where would a keeper hide one?"); }
    state.flags.drawerOpen = true;
    sfx.unlock();
    giveItem("screwdriver");
    if (!has("note")) state.inventory.push("note");
    renderInventory("screwdriver");
    renderRoom();
    say("The tiny key turns. Inside: a screwdriver — and the keeper's note. 📝");
    setTimeout(() => openModal("noteModal"), 650);
  },

  vent() {
    if (state.flags.ventOpen) return say("The vent gapes open. Behind it: dust, and nothing else worth having.");
    if (!has("screwdriver")) { sfx.denied(); return say("Four flat-head screws. You need a screwdriver, not fingernails."); }
    state.flags.ventOpen = true;
    sfx.search();
    giveItem("crank");
    renderRoom();
    say("Four screws out. Taped inside the vent: a brass crank. ⚙️");
  },

  orrery() {
    if (state.flags.orreryTurned) return say("The little planets turn slowly, keeping their own counsel.");
    if (!has("crank")) { sfx.denied(); return say("A brass orrery with an empty square socket. It wants a crank."); }
    state.flags.orreryTurned = true;
    const rings = $("orreryRings");
    rings.classList.remove("spinning"); void rings.getBoundingClientRect(); rings.classList.add("spinning");
    sfx.creak();
    setTimeout(() => {
      giveItem("ironKey");
      renderRoom();
      say("The planets align, the base pops open — a heavy iron key! 🔑");
    }, 900);
    say("The crank fits. The orrery begins to turn…");
  },

  clock() {
    state.flags.clockSeen = true;
    sfx.click();
    say(state.flags.noteRead
      ? "Stopped at 7:25, exactly as the note said. Seven… twenty-five."
      : "A handsome clock, stopped at 7:25. The second hand twitches, going nowhere.");
  },

  painting() {
    state.flags.paintingSeen = true;
    sfx.click();
    say("The keeper's painting: a moon, a wave, a star — left to right, over a quiet sea. ☾ ≋ ★");
  },

  rug() {
    sfx.click();
    say("Woven into the rug's border, over and over: moon, wave, star. The keeper really likes that order.");
  },

  books() {
    sfx.search();
    say("Tide tables, lighthouse manuals, a novel with the last page torn out. No keys, sadly.");
  },

  window() {
    sfx.click();
    say("Moonlight on the sea, and the rocks below. The door is the only sane way out.");
  },

  coat() {
    sfx.search();
    say("The keeper's coat. Pockets: a button, a bus ticket from 2019, and lint. No key.");
  },

  mug() {
    sfx.click();
    say("Cold tea. The keeper will be back for it — best be gone by then.");
  },

  lamp() {
    state.flags.lampOn = !state.flags.lampOn;
    sfx.click();
    renderRoom();
    say(state.flags.lampOn ? "Lamplight again. The room looks almost friendly." : "Dark. The moon and the glinting things remain. Lamp back on, perhaps?");
  },

  cat() {
    state.flags.catWoken += 1;
    sfx.meow();
    say(["The cat opens one eye, decides you are not food, and sleeps on. 🐈‍⬛",
         "A small, offended “mrrp”. The cat does not move. It owns this rug.",
         "The cat rolls over, showing its belly. A trap. You know it. It knows you know."][Math.min(state.flags.catWoken - 1, 2)]);
  },

  padlock() {
    if (state.locks.padlock) return say("Lock 1 hangs open. One down, in spirit if not in order.");
    if (!has("ironKey")) { sfx.denied(); shakeDoor(); return say("Lock 1: a heavy padlock. It wants a heavy iron key — not a tiny brass one."); }
    unlock("padlock", "The iron key turns with a deep clunk. Lock 1 is open! 🔓");
  },

  keypad() {
    if (state.locks.keypad) return say("Lock 2 glows green and open. The clock keeps its secret no longer.");
    sfx.click();
    openModal("keypadModal");
  },

  dials() {
    if (state.locks.dials) return say("Lock 3 sits open: moon, wave, star, exactly as painted.");
    sfx.click();
    openModal("dialModal");
  },

  door() {
    if (locksOpen() === 3) return escapeNow();
    sfx.denied();
    shakeDoor();
    const left = [];
    if (!state.locks.padlock) left.push("the padlock");
    if (!state.locks.keypad) left.push("the keypad");
    if (!state.locks.dials) left.push("the symbol dials");
    say(`The handle rattles, but ${left.join(", ")} still hold${left.length === 1 ? "s" : ""} the door.`);
  },
};

export function escapeNow() {
  if (state.escaped) return;
  state.escaped = true;
  sfx.creak();
  setTimeout(() => sfx.escape(), 350);
  renderRoom();
  onEscape();
}

// One entry point for every hotspot click, with item-use routing: a
// selected item is tried on the target first, and the room answers either
// way. With nothing selected, clicking a lock while carrying its key
// still works — the game never punishes a reasonable click.
export function handleAction(act) {
  if (!state.started || state.escaped) return;
  state.clicks += 1;
  state.idleSeconds = 0;
  document.querySelectorAll(".hot.nudge").forEach((el) => el.classList.remove("nudge"));
  const sel = state.selected;
  const fits = { drawer: "tinyKey", vent: "screwdriver", orrery: "crank", padlock: "ironKey" };
  if (sel && fits[act] && fits[act] !== sel) return wrongUse(act);
  // Examining a clue (clock, painting, rug…) always works, item in hand or
  // not: reading the room is never the wrong move.
  (actions[act] || (() => {}))();
}

export function submitKeypad(code) {
  if (code === "0725") {
    unlock("keypad", "0-7-2-5. A green light, a soft thunk. Lock 2 is open! 🔓");
    return true;
  }
  sfx.denied();
  shakeDoor();
  say("The keypad buzzes red. Four digits, a time of day — whose time?");
  return false;
}

export function checkDials() {
  if (state.dials.join() === DIAL_ANSWER.join()) {
    unlock("dials", "Moon, wave, star. The dials click home together. Lock 3 is open! 🔓");
    return true;
  }
  return false;
}
