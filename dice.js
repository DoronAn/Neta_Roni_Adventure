// A d20 for the table. Tap a strength first and that roll leans high (a hero rolling on what they're good at);
// tap nothing for a plain 1-20. The pick clears after every roll.
// Drawn and animated like the hero page's dice (ui.js, sound.js, style.css). A plain script (not a module), like
// the rest of the site; tests/dice.test.js loads it the same way.

const Dice = (() => {
  // A uniform whole number in [0, n), with no modulo bias.
  function below(n) {
    const limit = Math.floor(0x100000000 / n) * n;
    const word = new Uint32Array(1);
    do crypto.getRandomValues(word); while (word[0] >= limit);
    return word[0] % n;
  }
  const fair = () => 1 + below(20);
  // The higher of two draws from 10-20: 10 is rare, 20 comes about one roll in six.
  const strong = () => Math.max(10 + below(11), 10 + below(11));
  return { fair, strong };
})();

if (typeof document !== "undefined") {
  // dice.html?teal: the teal version (the hero page's colours for Neta's team: teal leads, orange frames).
  if (new URLSearchParams(location.search).has("teal")) {
    document.body.classList.add("team-neta");
    document.querySelector('meta[name="theme-color"]').content = "#1c7778";
  }
  const ORDER = ["str", "dex", "con", "int", "wis", "cha"];
  const ROLL_MS = 1100;
  const $ = (s) => document.querySelector(s);
  const face = $("#face"), grid = $("#strengths"), go = $("#roll");
  face.innerHTML = `<div class="die-wrap" id="die">${UI.d20()}</div>`;
  $("#stars").outerHTML = UI.stars();
  const wrap = $("#die"), num = wrap.querySelector(".d20-num");
  let pick = null, rolling = false;

  grid.innerHTML = ORDER.map((k) =>
    `<button type="button" class="card strength" data-k="${k}" aria-pressed="false">` +
    `<img class="badge" src="ui/badge_${k}.webp" alt=""><div class="name">${CATALOG.abilities[k].he}</div></button>`).join("");

  function show() {
    for (const b of grid.querySelectorAll(".strength")) {
      const on = b.dataset.k === pick;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    }
  }

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".strength");
    if (!b || rolling) return;
    pick = pick === b.dataset.k ? null : b.dataset.k;
    show();
  });

  // Gold stars fly out of the die on a 20, as they do round the hero's card.
  function sparks() {
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("i"), a = (i / 12) * Math.PI * 2, d = 90 + Math.random() * 60;
      s.className = "spark";
      s.style.setProperty("--dx", `${Math.cos(a) * d}px`);
      s.style.setProperty("--dy", `${Math.sin(a) * d}px`);
      s.style.top = "50%";
      face.appendChild(s);
    }
    setTimeout(() => face.querySelectorAll(".spark").forEach((s) => s.remove()), 1200);
  }

  function roll() {
    if (rolling) return;
    rolling = true;
    Sound.unlock();
    const result = pick ? Dice.strong() : Dice.fair();
    face.classList.remove("top");
    wrap.classList.remove("landed");
    wrap.classList.add("rolling");
    go.disabled = true;
    Sound.rattle(ROLL_MS / 1000);
    const spin = setInterval(() => { num.textContent = Dice.fair(); }, 70);
    setTimeout(() => {
      clearInterval(spin);
      num.textContent = result;
      wrap.classList.remove("rolling");
      wrap.classList.add("landed");
      Sound.land(0);
      if (result === 20) { face.classList.add("top"); sparks(); Sound.fanfare(); }
      pick = null;
      show();
      go.disabled = false;
      rolling = false;
    }, ROLL_MS);
  }

  go.addEventListener("click", roll);
  face.addEventListener("click", roll);
  face.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); roll(); } });
}
