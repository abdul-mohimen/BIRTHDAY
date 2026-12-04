#!/usr/bin/env node
/*
 * Lock a portrait so only someone with the access code can see it.
 *
 *   node tools/lock-portrait.js photo.webp "ACCESS-CODE" "NAME TO SHOW" [my-portrait.js]
 *
 * Optional flags (anywhere after the script name):
 *   --settings calibration.json   eye/face positions measured for this photo
 *   --dedication "text"           a line shown under the name after unlocking
 *   --iter 600000                 PBKDF2 rounds (default 600000)
 *
 * The photo, the name and the dedication are AES-256-GCM encrypted (key = PBKDF2-SHA256
 * of the code) and written to my-portrait.js. Because the encrypted file is public, use a
 * long code: a short one can be guessed offline.
 */
const fs = require("fs"), path = require("path");
const wc = require("crypto").webcrypto, subtle = wc.subtle;
const norm = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");   // same rule as lock.js

const argv = process.argv.slice(2);
const flags = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith("--")) { flags[a.slice(2)] = argv[++i]; }
  else positional.push(a);
}
const [photo, code, name = "", out = "my-portrait.js"] = positional;

(async () => {
  if (!photo || !norm(code)) {
    console.error('Usage: node tools/lock-portrait.js photo.webp "ACCESS-CODE" "NAME" [my-portrait.js] [--settings cal.json] [--dedication "..."]');
    process.exit(1);
  }
  const mime = { jpg: "jpeg", jpeg: "jpeg", png: "png", webp: "webp" }[path.extname(photo).slice(1).toLowerCase()];
  if (!mime) { console.error("Use a .jpg, .png or .webp photo."); process.exit(1); }

  const img = `data:image/${mime};base64,${fs.readFileSync(photo).toString("base64")}`;
  const iter = Number(flags.iter || 600000);
  const salt = wc.getRandomValues(new Uint8Array(16));
  const iv = wc.getRandomValues(new Uint8Array(12));

  const base = await subtle.importKey("raw", Buffer.from(norm(code)), "PBKDF2", false, ["deriveKey"]);
  const key = await subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);

  const payload = { img, name };
  if (flags.dedication) payload.dedication = flags.dedication;
  const data = Buffer.from(await subtle.encrypt({ name: "AES-GCM", iv }, key,
    Buffer.from(JSON.stringify(payload))));

  // Keep the eye/face calibration block that sits at the top of the output file.
  const old = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
  const cut = old.search(/window\.PORTRAIT_(SRC|LOCK)\s*=/);
  let head = "";
  if (flags.settings && fs.existsSync(flags.settings)) {
    head = fs.readFileSync(flags.settings, "utf8");          // fresh calibration wins
    if (!head.endsWith("\n\n")) head = head.trimEnd() + "\n\n";
  } else {
    head = cut > 0 ? old.slice(0, cut) : "";
  }
  if (!/window\.PORTRAIT_SETTINGS\s*=/.test(head)) {
    head = (flags.settings && fs.existsSync(flags.settings) ? fs.readFileSync(flags.settings, "utf8") : "")
      || "window.PORTRAIT_SETTINGS = { eyes: [], face: { x: 0.5, y: 0.4, w: 0.17, h: 0.25 }, mouth: null,\n" +
         "  wind: { x: 0, y: 0 }, body: [], hand: [], fingers: [] };\n\n";
    if (!head.endsWith("\n\n")) head = head.trimEnd() + "\n\n";
  }

  const b = (x) => Buffer.from(x).toString("base64");
  fs.writeFileSync(out, `${head}window.PORTRAIT_LOCK = { iter: ${iter}, salt: "${b(salt)}", iv: "${b(iv)}", data: "${data.toString("base64")}" };\n`);
  console.log("Locked ->", out);
})();
