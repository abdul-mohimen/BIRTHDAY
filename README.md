# ✨ Animated ASCII Portrait

Turn a photo into a **living ASCII portrait**: it breathes, blinks, follows your cursor,
adds a subtle smile pulse and gentle head sway, and lets the hair move in the wind. Switch to
webcam mode for a mirrored live ASCII feed with face-landmark tracking and automatic face framing.

Photo mode is plain HTML + CSS + JavaScript. Webcam tracking uses MediaPipe Tasks Vision and a
model downloaded from its public CDN; the webcam feed is processed locally in your browser and
is not recorded or uploaded by this project.

Follow [@pranjal.samaiya](https://www.instagram.com/pranjal.samaiya/) on Instagram for more builds like this.
Original project by [@aiwithaarzoo](https://github.com/aiwithaarzoo/animated-ASCII-portrait).

---

## 1. Try it in 30 seconds

1. Download this repo (**Code → Download ZIP**, then unzip) or `git clone` it.
2. Open `index.html` in a current desktop browser. If the browser does not offer camera access
   from the local file, serve the folder from `localhost`: run `python -m http.server 8000` in this
   folder, then open `http://localhost:8000`.
3. The supplied portrait is bundled and loads automatically. No first-time photo upload is needed.
   Use **Choose photo** only when you want to replace it; a replacement is saved locally in IndexedDB
   and restored automatically on future visits on the same browser/device.
4. The eye positions are pre-calibrated for the bundled portrait. Press **`C`** only if you want
   to adjust them. The lower face is covered by the mask, so the still-photo smile effect is disabled.
5. Press **Start webcam** and allow camera access. The page downloads the face-tracking model,
   then tracks your face and automatically follows its position. Press **Stop webcam** to return
   to the saved photo.

Webcam mode needs an internet connection for the MediaPipe browser package and model download.
The camera stream itself stays on the device; this project does not record it or send it to a server.
MediaPipe notes that input media is processed on-device, while its library may send performance and usage metrics.

## 2. Bundled portrait and privacy

The supplied portrait is already embedded in **`my-portrait.js`**, so the page opens directly to it
without a first-time upload. The image is part of this ZIP and is loaded locally by the browser;
it is not sent to a server. Keep this file included when moving the project to another computer.

Use **Choose photo** to replace it. Replacement photos are kept in this browser/device's IndexedDB and are not synced to other devices. If you publish the project online or share the ZIP,
remember that the bundled image is included and can be viewed by anyone who receives it.

## 3. Fine-tune it (optional)

All settings live at the top of `my-portrait.js` (or `portrait.js`). Positions are fractions of
the photo: `x` 0 = left edge → 1 = right edge, `y` 0 = top → 1 = bottom.
Press **`D`** to see every setting drawn as green shapes over your photo.

| Setting | What it does | Example |
|---|---|---|
| `eyes` | Eye centres and sizes, for blinking and gaze | set by pressing `C` |
| `face` | Face oval; dark areas outside it are treated as hair | set by pressing `C` |
| `mouth` | Mouth centre and size for smile motion; `null` disables it for the masked portrait | set by pressing `M` only when visible |
| `wind` | Direction the hair blows: `x: 1` right, `x: -1` left, `y: -0.2` slightly up | `{ x: 1, y: -0.2 }` |
| `body` | Dark clothing areas, so they breathe instead of blowing like hair | `[[[0.05,0.88],[0.2,0.87],[0.25,1],[0.05,1]]]` |
| `hand` | Outline of a visible hand (polygon) | `[[0.23,0.55],[0.28,0.45],…]` |
| `fingers` | Each finger as a line from knuckle to fingertip | `[[[0.23,0.55],[0.26,0.49],[0.29,0.46]], …]` |

To find coordinates for `body`, `hand` and `fingers`: open your photo in any image viewer that
shows the cursor position, and divide by the photo's width/height. Or guess, press `D`, adjust.
Leave them as `[]` if you don't need them.

In `animated-ascii.js` you can also change:

| Constant | Default | Effect |
|---|---|---|
| `CHAR_SIZE` | `9.5` | Character height in px. Lower = more detail, higher = chunkier |
| `RAMP` | `" .:-~=+*?!7%8@0"` | Characters from lightest to densest |
| `REVEAL_SECONDS` | `3.4` | Length of the opening reveal |

## Tips for the best result

- **Background:** a plain white/light backdrop or a cut-out PNG with transparency works best.
  The background is removed automatically, and loose flyaway hairs over it are kept as faint strokes.
- **Lighting:** an evenly lit face with a clear contrast against the hair.
- **Framing:** head and shoulders, face roughly in the upper middle. Landscape or portrait both work.
- **Size:** around 700–1200 px wide is plenty; bigger photos just make `my-portrait.js` larger.

## Controls

| Do this | What happens |
|---|---|
| Move the mouse | Gentle ripples and a soft spotlight follow the cursor; the eyes follow you |
| Click / tap | A ripple spreads through the portrait |
| `C` | Set-up: click eyes and chin (photo mode) |
| `M` | Set the mouth centre for smile animation (use only when the mouth is visible) |
| `V` | Start/stop webcam mode |
| **Webcam expression: ON/OFF** | Toggle smile-expression response in webcam mode |
| **Start webcam / Stop webcam** | Start/stop real-time camera face tracking |
| `D` | Show the photo and all settings as green shapes |
| `T` | Switch between dark (colour on black) and paper (colour ink on white) |
| `S` | Save the current frame as a PNG |
| `R` | Replay the reveal |
| `P` or **Choose photo** | Select a replacement photo |
| Drop a photo | Load and save a different photo instantly |

## What's alive

- **Cinematic, borderless scene**: fills the window, fades in from black, starts close on the
  eyes and pulls back; the portrait's edges feather into a drifting ASCII backdrop with a beam
  of light, vignette, film grain and a soft glow
- **Decoding reveal**: characters scramble, then settle, from the face outwards
- **Breathing**: the lower body rises, widens slightly and sways
- **Hair in the wind**: only some strands catch the wind (plus loose flyaways), pushed in the
  `wind` direction and settling back, like real hair
- **Flyaway hairs**: thin strands over the background drawn as faint `- / | \ ~` strokes
- **Blinking** and **eyes that follow** your cursor
- **Subtle head sway** for still photos; mouth animation is intentionally disabled for the bundled masked portrait
- **Live webcam mode** with MediaPipe face landmarks, mirror preview, expression response and auto-framing
- **Fingers**: each finger gets a bright core, a dark gap from its neighbour and a glint
- **Shimmer**, dust, cursor ripples and click ripples; respects "reduce motion"
- **One-time local photo save** with automatic restore on the same browser/device
- **Crisper character rendering** with a restrained sharpening pass and reduced glow blur

## Share your portrait

- **Privately:** zip the folder (including `my-portrait.js`) and send it. The receiver just
  double-clicks `index.html`.
- **As a public web page (GitHub Pages):** only if you're happy for your photo to be public,
  delete the `my-portrait.js` line from `.gitignore`, commit it, push to GitHub, then go to
  *Settings → Pages* and deploy from the main branch.

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `style.css` | Layout, welcome screen and messages |
| `animated-ascii.js` | Photo/webcam → characters, animation, storage and controls |
| `face-tracking.js` | MediaPipe face landmark detector used by webcam mode |
| `portrait.js` | Default settings, no photo (safe to commit) |
| Browser IndexedDB | Locally saved photo, restored automatically on that browser/device |
| `my-portrait.js` | Bundled default portrait + eye calibration settings |
| `tools/embed-photo.js` | Bakes a photo into `my-portrait.js` |

## How it works

1. The photo is drawn onto a tiny hidden canvas, one pixel per character.
2. Each pixel's brightness (with a local-contrast boost) picks a bold character from
   ` .:-~=+*?!7%8@0`: hair becomes light strokes, skin becomes solid `8 @ 0`. Each character
   takes the photo's own colour, and a blurred copy on top makes it glow.
3. The background (transparent, or white connected to the photo's edge) is removed, and the
   characters near the edge fade out over ~60px so there's no visible border.
4. Every frame, each character gets small offsets for breathing, hair, head sway, smile,
   cursor and ripples; eye characters are swapped to move the pupils and close the lids.
5. In webcam mode, MediaPipe finds face landmarks locally. The detected face controls a moving
   portrait crop and eye/mouth calibration so the live ASCII view follows the person in frame.

## License

[MIT](LICENSE): free to use, change and share.

## Optional: make a portrait private

This build is public: anyone with the link can see the portrait. To hide a portrait behind an access code instead,
encrypt it (Node 18+):

    node tools/lock-portrait.js photo.webp "XXXX-XXXX-XXXX" "NAME TO SHOW"

Use a long random code (12+ characters): the encrypted file is public, so a short code could be guessed offline.
Press **C** after unlocking to calibrate the eyes for a new photo and paste the numbers at the top of `my-portrait.js`.
