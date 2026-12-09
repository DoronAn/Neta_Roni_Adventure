// A d20 for the table. Tap a strength first and that roll leans high (a hero rolling on what they're good at);
// tap nothing for a plain 1-20. The pick clears after every roll.
// A plain script (not a module), like the rest of the site; tests/dice.test.js loads it the same way.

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
  const ORDER = ["str", "dex", "con", "int", "wis", "cha"];
  const $ = (s) => document.querySelector(s);
  const face = $("#face"), num = $("#num"), grid = $("#strengths"), go = $("#roll");
  let pick = null, rolling = false;

  grid.innerHTML = ORDER.map((k) =>
    `<button type="button" class="str" data-k="${k}" aria-pressed="false">` +
    `<img src="ui/badge_${k}.webp" alt=""><span>${CATALOG.abilities[k].he}</span></button>`).join("");

  function show() {
    for (const b of grid.querySelectorAll(".str")) b.setAttribute("aria-pressed", String(b.dataset.k === pick));
  }

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".str");
    if (!b || rolling) return;
    pick = pick === b.dataset.k ? null : b.dataset.k;
    show();
  });

  function roll() {
    if (rolling) return;
    rolling = true;
    const result = pick ? Dice.strong() : Dice.fair();
    face.classList.remove("top");
    face.classList.add("tumble");
    go.disabled = true;
    const flicker = setInterval(() => { num.textContent = Dice.fair(); }, 55);
    setTimeout(() => {
      clearInterval(flicker);
      num.textContent = result;
      face.classList.remove("tumble");
      face.classList.toggle("top", result === 20);
      pick = null;
      show();
      go.disabled = false;
      rolling = false;
    }, 700);
  }

  go.addEventListener("click", roll);
  face.addEventListener("click", roll);
}
