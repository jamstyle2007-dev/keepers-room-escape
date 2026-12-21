// The inventory bar: what you have found, always on screen, one click to
// select an item and a second click (in the room) to use it.

import { ITEMS, state } from "./state.js";
import { sfx } from "./audio.js";

const bar = () => document.getElementById("inventory");
const info = () => document.getElementById("selectedInfo");

let onNoteRead = () => {};
export function setNoteReader(fn) { onNoteRead = fn; }

export function renderInventory(freshId = null) {
  const el = bar();
  el.innerHTML = "";
  if (state.inventory.length === 0) {
    const empty = document.createElement("div");
    empty.className = "inv-empty";
    empty.textContent = "Empty pockets. Search the room — click anything curious.";
    el.appendChild(empty);
  }
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "inv-item" + (state.selected === id ? " selected" : "") + (id === freshId ? " fresh" : "");
    btn.setAttribute("aria-label", `${item.name}. ${item.blurb}`);
    btn.innerHTML = `<span class="icon">${item.icon}</span><span>${item.name}</span>`;
    btn.addEventListener("click", () => selectItem(id));
    el.appendChild(btn);
  }
  info().textContent = state.selected
    ? `${ITEMS[state.selected].icon} ${ITEMS[state.selected].name} — ${ITEMS[state.selected].blurb}`
    : "Nothing selected";
}

function selectItem(id) {
  if (id === "note") { sfx.click(); onNoteRead(); return; }
  state.selected = state.selected === id ? null : id;
  sfx.click();
  renderInventory();
}

export function giveItem(id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  state.selected = id === "note" ? state.selected : id;
  sfx.pickup();
  renderInventory(id);
}

export function clearSelection() {
  state.selected = null;
  renderInventory();
}
