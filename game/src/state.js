// Shared game state for The Keeper's Room, plus the item catalogue and
// the staged hint ladder. Every puzzle flag lives here so the room, the
// inventory and the modals always agree with each other.

export const ITEMS = {
  tinyKey:    { icon: "🗝️", name: "Tiny brass key",  blurb: "Small enough for a desk drawer." },
  screwdriver:{ icon: "🪛", name: "Screwdriver",     blurb: "Flat head. Four screws somewhere are nervous." },
  note:       { icon: "📝", name: "Keeper's note",   blurb: "Click to read it again." },
  crank:      { icon: "⚙️", name: "Brass crank",     blurb: "It fits a square socket, somewhere round." },
  ironKey:    { icon: "🔑", name: "Heavy iron key",  blurb: "Cut for a serious padlock." },
};

export const DIAL_SYMBOLS = ["☀", "⚓", "♦", "☾", "≋", "★"];
export const DIAL_ANSWER = ["☾", "≋", "★"];   // moon, wave, star — the painting, left to right
export const KEYPAD_CODE = "0725";              // the stopped clock: seven twenty-five

export function freshState() {
  return {
    started: false,
    escaped: false,
    seconds: 0,
    clicks: 0,
    hintsUsed: 0,
    hintStep: 0,
    idleSeconds: 0,
    inventory: [],        // item ids, in the order found
    selected: null,       // selected item id or null
    flags: {
      plantSearched: false,
      drawerOpen: false,
      noteRead: false,
      ventOpen: false,
      orreryTurned: false,
      clockSeen: false,
      paintingSeen: false,
      lampOn: true,
      catWoken: 0,
    },
    locks: { padlock: false, keypad: false, dials: false },
    dials: ["☀", "⚓", "♦"],
    keypadEntry: "",
  };
}

export const state = freshState();

export function resetState() {
  Object.assign(state, freshState());
}

export function locksOpen() {
  return Object.values(state.locks).filter(Boolean).length;
}

export function has(itemId) {
  return state.inventory.includes(itemId);
}

// The objective line in the HUD always names the current goal, so a player
// who looks away mid-game can pick the thread back up at a glance.
export function currentObjective() {
  const f = state.flags;
  if (state.escaped) return "Out. Dawn, sea air, freedom.";
  if (locksOpen() === 3) return "All three locks are open — try the door handle!";
  if (!f.plantSearched) return "Search the room. Something small is glinting…";
  if (!f.drawerOpen) return "A tiny key. What tiny lock does it fit?";
  if (!f.ventOpen) return "A screwdriver, and a note. Read, then unscrew.";
  if (!f.orreryTurned) return "A brass crank. What round thing wants turning?";
  if (locksOpen() === 0) return "Three locks on the door. You hold the padlock's key.";
  return `The door still holds: ${3 - locksOpen()} lock${locksOpen() === 2 ? "" : "s"} to go.`;
}

// Hints escalate from a nudge to the plain answer, and the ladder follows
// the player's actual progress instead of restarting from the top.
export function nextHint() {
  const f = state.flags;
  const ladder = [];
  if (!f.plantSearched) ladder.push(
    "Something in the room is catching the lamplight. Look low, look green.",
    "Search the plant pot on the desk — a tiny key is buried in the soil.");
  else if (!f.drawerOpen) ladder.push(
    "Tiny keys open tiny locks. The desk has one.",
    "Use the tiny brass key on the desk drawer.");
  else if (!f.ventOpen) ladder.push(
    "Read the note, then look for four screws that want a screwdriver.",
    "Unscrew the wall vent, left of the desk, with the screwdriver.");
  else if (!f.orreryTurned) ladder.push(
    "The crank turns something round and brass, and it keeps a secret inside.",
    "Fit the crank into the orrery's socket and turn it.");
  if (!state.locks.padlock && f.orreryTurned) ladder.push(
    "The heavy iron key was cut for exactly one lock in this room.",
    "Use the heavy iron key on Lock 1, the padlock.");
  if (!state.locks.keypad) ladder.push(
    "The keypad wants a time of day. One clock in here has an opinion.",
    "The clock stopped at 7:25. Enter 0-7-2-5 on the keypad.");
  if (!state.locks.dials) ladder.push(
    "The dials want three symbols in order. The keeper painted them twice.",
    "Set the dials to moon, wave, star — like the painting, left to right.");
  if (locksOpen() === 3) ladder.push("Everything is open. The handle, quickly, before the cat judges you.");
  const hint = ladder[Math.min(state.hintStep, ladder.length - 1)];
  state.hintStep += 1;
  state.hintsUsed += 1;
  return hint;
}

// Which hotspot to gently pulse after 45 idle seconds: the next thing the
// puzzle chain wants, never a lock the player cannot open yet.
export function nudgeTarget() {
  const f = state.flags;
  if (!state.started || state.escaped) return null;
  if (!f.plantSearched) return "plant";
  if (!f.drawerOpen) return "drawer";
  if (!f.ventOpen) return "vent";
  if (!f.orreryTurned) return "orrery";
  if (!state.locks.padlock) return "padlock";
  if (!state.locks.keypad) return "keypad";
  if (!state.locks.dials) return "dials";
  return "door";
}
