/* Small touches around the portrait once the gate is open:
 * a quiet monogram in the corner, and a line of words that changes gently. */
(() => {
  const quotes = [
    "Grace that never needs to announce itself.",
    "Quiet strength, written in every line.",
    "Respect is the finest word we own.",
    "Some names are worn like light.",
    "Patience is a language, and she speaks it well.",
  ];
  const quoteEl = document.getElementById("quote");
  if (quoteEl) {
    let i = 0;
    quoteEl.textContent = quotes[0];
    const swap = () => {
      quoteEl.classList.add("is-fading");
      setTimeout(() => {
        i = (i + 1) % quotes.length;
        quoteEl.textContent = quotes[i];
        quoteEl.classList.remove("is-fading");
      }, 900);
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) setInterval(swap, 7200);
  }

  // The note: a short letter, opened on request.
  const note = document.getElementById("note");
  const openBtn = document.getElementById("note-open");
  const closeBtn = document.getElementById("note-close");
  if (!note) return;
  const show = () => { note.hidden = false; requestAnimationFrame(() => note.classList.add("is-visible")); if (closeBtn) closeBtn.focus(); };
  const hide = () => { note.classList.remove("is-visible"); setTimeout(() => { note.hidden = true; }, 420); if (openBtn) openBtn.focus(); };
  if (openBtn) openBtn.addEventListener("click", show);
  if (closeBtn) closeBtn.addEventListener("click", hide);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !note.hidden) hide(); });
})();
