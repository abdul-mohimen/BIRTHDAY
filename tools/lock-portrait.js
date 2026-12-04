#!/usr/bin/env node
/*
 * Lock a portrait so only someone with the access code can see it.
 *   node tools/lock-portrait.js photo.webp "XXXX-XXXX-XXXX" "NAME TO SHOW" [my-portrait.js]
 * The photo and the name are AES-256-GCM encrypted (key = PBKDF2-SHA256 of the code, 600k rounds)
 * and written to my-portrait.js. The eye/face calibration at the top of that file is kept.
 */
const fs = require("fs"), path = require("path");
const wc = require("crypto").webcrypto, subtle = wc.subtle;
const norm = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");   // same rule as lock.js
(async () => {
  const [photo, code, name = "", out = "my-portrait.js"] = process.argv.slice(2);
  if (!photo || !norm(code)) { console.error('Usage: node tools/lock-portrait.js photo.webp "ACCESS-CODE" "NAME" [my-portrait.js]'); process.exit(1); }
  const mime = { jpg: "jpeg", jpeg: "jpeg", png: "png", webp: "webp" }[path.extname(photo).slice(1).toLowerCase()];
  if (!mime) { console.error("Use a .jpg, .png or .webp photo."); process.exit(1); }
  const img = `data:image/${mime};base64,${fs.readFileSync(photo).toString("base64")}`;
  const iter = 600000, salt = wc.getRandomValues(new Uint8Array(16)), iv = wc.getRandomValues(new Uint8Array(12));
  const base = await subtle.importKey("raw", Buffer.from(norm(code)), "PBKDF2", false, ["deriveKey"]);
  const key = await subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const data = Buffer.from(await subtle.encrypt({ name: "AES-GCM", iv }, key, Buffer.from(JSON.stringify({ img, name }))));
  const old = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
  const cut = old.search(/window\.PORTRAIT_(SRC|LOCK)\s*=/);
  const b = (x) => Buffer.from(x).toString("base64");
  fs.writeFileSync(out, `${cut > 0 ? old.slice(0, cut) : ""}window.PORTRAIT_LOCK = { iter: ${iter}, salt: "${b(salt)}", iv: "${b(iv)}", data: "${data.toString("base64")}" };\n`);
  console.log("Locked ->", out);
})();
