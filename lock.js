/*
 * Access-code gate. The photo and the name are AES-256-GCM encrypted (key derived from the
 * access code with PBKDF2-SHA256), so without the code only unreadable data is public.
 */
(() => {
  const L = window.PORTRAIT_LOCK;
  if (!L) return;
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
  const box = document.createElement("div");
  box.id = "lock";
  box.innerHTML = '<div class="card"><div class="mark">\u25c6</div><h2>PRIVATE PORTRAIT</h2>' +
    '<input id="lock-code" type="text" placeholder="ACCESS CODE" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" />' +
    '<button id="lock-go" type="button">UNLOCK</button><small id="lock-msg"></small></div>';
  document.body.appendChild(box);
  const input = box.querySelector("#lock-code"), btn = box.querySelector("#lock-go"), msg = box.querySelector("#lock-msg");
  window.PORTRAIT_READY = new Promise((resolve) => {
    async function go() {
      if (!norm(input.value)) return;
      btn.disabled = true; msg.textContent = "";
      try {
        const d = await open(input.value);
        window.PORTRAIT_SRC = d.img;
        if (d.name) {
          document.title = d.name;
          const np = document.getElementById("nameplate");
          if (np) { np.textContent = d.name; np.style.animation = "none"; void np.offsetWidth; np.style.animation = ""; }
        }
        box.classList.add("done"); setTimeout(() => box.remove(), 1000);
        resolve();
      } catch (_) {
        msg.textContent = window.isSecureContext ? "WRONG CODE" : "OPEN THIS PAGE OVER HTTPS";
        btn.disabled = false; box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); input.select();
      }
    }
    btn.addEventListener("click", go);
    input.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go(); });
    input.addEventListener("keyup", (e) => e.stopPropagation());
    input.focus();
  });
})();
