/*
 * The gate. The portrait and the name are AES-256-GCM encrypted (key derived from the
 * access code with PBKDF2-SHA256), so without the code only unreadable data is public.
 *
 * Flow: a quiet cover ("Tap to open") → the code field → the reveal.
 */
(() => {
  const L = window.PORTRAIT_LOCK;
  const gate = document.getElementById("lock");
  const cover = document.getElementById("gate-cover");
  const form = document.getElementById("gate-form");
  const openBtn = document.getElementById("gate-open");
  const backBtn = document.getElementById("gate-back");
  if (!gate) return;

  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const norm = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");

  async function open(code) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(code)), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(L.salt), iterations: L.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(L.iv) }, key, b64(L.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  window.PORTRAIT_OPEN = open;

  // If this build carries no encrypted portrait, the gate simply steps aside.
  if (!L) {
    gate.classList.add("is-gone");
    gate.setAttribute("hidden", "");
    document.body.classList.add("is-open");
    const bar = document.getElementById("controls");
    if (bar) bar.hidden = false;
    window.PORTRAIT_READY = Promise.resolve();
    return;
  }

  const input = document.getElementById("lock-code");
  const goBtn = document.getElementById("lock-go");
  const msg = document.getElementById("lock-msg");

  function showForm() {
    cover.hidden = true;
    form.hidden = false;
    requestAnimationFrame(() => input && input.focus({ preventScroll: true }));
  }
  function showCover() {
    form.hidden = true;
    cover.hidden = false;
    if (msg) msg.textContent = "";
    if (input) input.value = "";
  }
  if (openBtn) openBtn.addEventListener("click", showForm);
  if (backBtn) backBtn.addEventListener("click", showCover);

  window.PORTRAIT_READY = new Promise((resolve) => {
    async function submit(event) {
      if (event) event.preventDefault();
      if (!norm(input.value)) { showForm(); return; }
      goBtn.disabled = true;
      goBtn.firstElementChild ? (goBtn.firstElementChild.textContent = "Unlocking…") : (goBtn.textContent = "Unlocking…");
      msg.textContent = "";
      msg.style.color = "";
      try {
        const d = await open(input.value);
        window.PORTRAIT_SRC = d.img;
        if (d.name) {
          const title = document.getElementById("nameplate");
          if (title) title.textContent = d.name;
          if (d.dedication) {
            const line = document.getElementById("dedication");
            if (line) line.textContent = d.dedication;
          }
          document.title = d.name;
        }
        // Fade the gate away, then let the portrait take the stage.
        gate.classList.add("is-leaving");
        document.body.classList.add("is-open");
        const toolbar = document.getElementById("controls");
        if (toolbar) toolbar.hidden = false;
        setTimeout(() => { gate.classList.add("is-gone"); gate.setAttribute("hidden", ""); }, 1350);
        resolve();
      } catch (_) {
        const canDecrypt = !!(window.crypto && window.crypto.subtle);
        msg.textContent = canDecrypt ? "That code does not match" : "Open this page over HTTPS";
        goBtn.disabled = false;
        goBtn.firstElementChild ? (goBtn.firstElementChild.textContent = "Open") : (goBtn.textContent = "Open");
        form.classList.remove("shake");
        void form.offsetWidth;
        form.classList.add("shake");
        input.select();
      }
    }
    form.addEventListener("submit", submit);
    input.addEventListener("keydown", (e) => e.stopPropagation());
    input.addEventListener("keyup", (e) => e.stopPropagation());
  });
})();
