# ✦ A Private Portrait — Miss Laiba

A keepsake page: an animated portrait that breathes, blinks and follows your cursor, kept behind a
quiet cover and an access code. The portrait, the name and the dedication are **encrypted in the
file itself** (AES-256-GCM, key derived from the code), so without the code there is nothing to see.

> **The code is `LAIBA`** — her name opens the door.

---

## What you see

1. **The cover** — a dark, gold-lit screen with a monogram locket, her name, an Urdu line and one
   button: *Tap to open*.
2. **The gate** — a single field asking for the access code. A wrong code shakes gently and says
   *"That code does not match"*; nothing about the portrait leaks.
3. **The portrait** — the gate fades away and the ASCII portrait draws itself in: characters
   scramble, settle from the face outwards, then the scene breathes. Her name, the Urdu dedication
   and a line of words fade in beneath it, with a *Read the note* button for a short letter.
4. **The quiet extras** — eyes that follow the cursor, blinks, head sway, a light sweep, drifting
   dust, click ripples, a rotating quote, and a `T` key that flips the whole scene to paper-white.

Everything is local: no server, no upload, no database. Just files.

## Open it

Open `index.html` in a current browser (Chrome, Edge, Safari, Firefox).

If the browser refuses file-based crypto or the webcam from `file://`, serve the folder locally:

    python3 -m http.server 8080

then visit `http://localhost:8080`. **Enter `LAIBA`** to unlock.

Webcam mode (optional) downloads the MediaPipe model on first use; the camera stream is processed in
the browser and is never recorded or sent anywhere by this project.

## Change the code, the photo or the words

All three live in one encrypted file, so you regenerate it with the bundled tool (Node 18+):

    node tools/lock-portrait.js photo.webp "NEW-CODE" "MISS LAIBA" my-portrait.js \
      --dedication "ہر نظر میں ادب، ہر لفظ میں احترام"

- `photo.webp` — any `.jpg`, `.png` or `.webp`. A bright, evenly lit portrait works best.
- `NEW-CODE` — case and punctuation are ignored, so `MISS LAIBA`, `misslaiba` and `LAIBA` all open it
  as long as the letters and digits match. **Use a long code if you publish the page**: the encrypted
  block is public, so a short code can be guessed offline.
- `--settings calibration.json` — optional eye/face coordinates, so the new photo blinks and looks in
  the right place. Easiest way to get them: open the page, press **`C`**, click the two pupils and the
  chin, then copy the printed block into your settings file.
- `--dedication "..."` — the line shown under her name after unlocking (Urdu or English).

What is *not* encrypted: the text in `index.html` (the cover title, the Urdu line on the cover, and
the letter in `#note`). Those are page furniture — edit them freely; there is no build step.

## Controls

| Do this | What happens |
|---|---|
| Move the mouse | Ripples and a soft spotlight follow the cursor; the eyes follow you |
| Click / tap | A ripple spreads through the portrait |
| **Read the note** | Opens the short letter (Esc closes it) |
| **Start webcam** | Live ASCII of your camera with face tracking and auto-framing |
| `C` | Recalibrate the eyes and face for a different photo |
| `D` | Show the photo and calibration shapes in green |
| `T` | Switch dark ↔ paper theme |
| `S` | Save the current frame as a PNG |
| `R` | Replay the reveal |
| `P` | Choose a replacement photo (kept in this browser only) |

## Put it online (Railway, Render, Fly, VPS)

The folder ships with a zero-dependency server, so any host that runs `npm start` will serve it:

    npm start          # → http://localhost:8080

- `server.js` — serves only the page's own files (internals and dotfiles return 404) and has a
  `/healthz` route for platform health checks.
- `railway.json` — Nixpacks build, `node server.js` start command, `/healthz` healthcheck.
- `package.json` — `start` script and Node ≥ 18.

**Railway still shows an old page?** It is almost always watching a branch (`main`) that does not
have this work yet — a Railway service deploys **one branch only**, and side branches are invisible
to it. Merge the PR into `main` (or point the service at this branch in *Settings → Source → Branch*),
then redeploy. Full checklist in [DEPLOY.md](DEPLOY.md).

## Files

| File | What it is |
|---|---|
| `index.html` | The cover, the gate, the portrait canvas, the tribute and the letter |
| `style.css` | The whole look: gold-on-ink cover, gate, tribute, note |
| `lock.js` | Decrypts the portrait with the code and runs the cover → gate → reveal flow |
| `animated-ascii.js` | Photo → characters, the animation, webcam mode, calibration |
| `face-tracking.js` | MediaPipe face landmarks for webcam mode |
| `tribute.js` | The rotating quote and the note dialog |
| `my-portrait.js` | **Encrypted** portrait + name + dedication (the only file with the image) |
| `portrait.js` | Fallback settings used when no portrait is bundled |
| `tools/lock-portrait.js` | Re-locks a photo with a new code/settings/dedication |
| `server.js` | Zero-dependency static server + `/healthz` for hosting |
| `package.json` · `railway.json` · `Procfile` | `npm start` and Railway service config |
| `DEPLOY.md` | Step-by-step deploy + "why is my deploy stale" checklist |

## A note on privacy

The image is encrypted, but this is a keepsake, not a vault: whoever has the file and the code can
open it, and anyone who can run the page in a browser can also see the *code-free* text in
`index.html`. Keep the folder to yourself if that matters, and pick a code that is not guessable if
you ever host it publicly. `robots` is set to `noindex`.

## License

[MIT](LICENSE). The ASCII engine comes from
[@aiwithaarzoo](https://github.com/aiwithaarzoo/animated-ASCII-portrait) — see the original README
for the full history.
