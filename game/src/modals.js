// Close-up panels: the keeper's note, the keypad (Lock 2) and the symbol
// dials (Lock 3). Big, readable, keyboard-friendly — digits type into the
// keypad, Esc steps back from any panel.

import { state, DIAL_SYMBOLS } from "./state.js";
import { submitKeypad, checkDials, renderRoom } from "./puzzles.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
let openId = null;

export function openModal(id) {
  openId = id;
  $("modalBackdrop").classList.remove("hidden");
  document.querySelectorAll(".modal").forEach((m) => m.classList.toggle("hidden", m.id !== id));
  if (id === "keypadModal") renderKeypad();
  if (id === "dialModal") renderDials();
}

export function closeModal() {
  openId = null;
  $("modalBackdrop").classList.add("hidden");
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
}

export function modalOpen() { return openId; }

function renderKeypad() {
  const shown = state.keypadEntry.padEnd(4, "•").split("").join(" ");
  $("keypadDisplay").textContent = shown;
}

function pressDigit(d) {
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += d;
  sfx.key();
  renderKeypad();
}

function enterKeypad() {
  if (state.keypadEntry.length < 4) { sfx.denied(); return; }
  const code = state.keypadEntry;
  state.keypadEntry = "";
  if (submitKeypad(code)) closeModal();
  else renderKeypad();
}

function renderDials() {
  const row = $("dialRow");
  row.innerHTML = "";
  state.dials.forEach((sym, i) => {
    const wrap = document.createElement("div");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dial-btn";
    btn.textContent = sym;
    btn.setAttribute("aria-label", `Dial ${i + 1}, showing ${sym}. Click to turn.`);
    btn.addEventListener("click", () => {
      const next = DIAL_SYMBOLS[(DIAL_SYMBOLS.indexOf(state.dials[i]) + 1) % DIAL_SYMBOLS.length];
      state.dials[i] = next;
      sfx.dial();
      renderDials();
      renderRoom();
      if (checkDials()) setTimeout(closeModal, 700);
    });
    const cap = document.createElement("div");
    cap.className = "dial-cap";
    cap.textContent = ["DIAL I", "DIAL II", "DIAL III"][i];
    wrap.append(btn, cap);
    row.appendChild(wrap);
  });
}

export function initModals() {
  const grid = $("keypadGrid");
  for (const d of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = d;
    btn.disabled = d === "";
    btn.style.visibility = d === "" ? "hidden" : "";
    btn.addEventListener("click", () => {
      if (d === "⌫") { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.key(); renderKeypad(); }
      else pressDigit(d);
    });
    grid.appendChild(btn);
  }
  $("keypadClear").addEventListener("click", () => { state.keypadEntry = ""; renderKeypad(); });
  $("keypadEnter").addEventListener("click", enterKeypad);
  document.querySelectorAll(".close-modal").forEach((b) =>
    b.addEventListener("click", () => { sfx.click(); closeModal(); }));
  $("modalBackdrop").addEventListener("click", (e) => { if (e.target.id === "modalBackdrop") closeModal(); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
    if (openId !== "keypadModal") return;
    if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
    if (e.key === "Backspace") { state.keypadEntry = state.keypadEntry.slice(0, -1); renderKeypad(); }
    if (e.key === "Enter") enterKeypad();
  });
}
