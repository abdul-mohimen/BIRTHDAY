# Deploying to Railway

This folder is a **static site**. `server.js` is a tiny zero-dependency Node server (no build step),
so Railway can run it as-is.

## 1. Push this branch to GitHub

    git push -u origin <your-branch>

## 2. Merge it into the branch Railway deploys

**This is the step that is usually missed.** A Railway service watches **one branch** (normally
`main`). If the work sits on a side branch, Railway never sees it — the URL keeps serving the old page.

Either merge the pull request into `main`, or set the service's branch:

*Railway → your service → Settings → Source → Branch* → choose the branch that has these files.

## 3. Railway service settings

| Setting | Value |
|---|---|
| Builder | **Nixpacks** (auto-detected from `package.json`) |
| Build command | leave empty (nothing to build) |
| Start command | `node server.js` — already in `railway.json` |
| Healthcheck path | `/healthz` — already in `railway.json` |
| Port | Railway injects `PORT`; `server.js` binds `0.0.0.0` and listens on it |

No environment variables are required, and nothing secret is read at runtime.

## 4. Generate a public domain

*Railway → service → Settings → Networking → **Generate Domain***, then open it. The gold cover
screen should appear; the access code (`LAIBA`) opens the portrait.

## 5. If it still shows the old version

1. **Check the commit.** *Deployments* → the newest deployment's commit hash must match
   `git log -1 --format=%h`. If not, Railway is watching another branch (step 2).
2. **Redeploy.** *Deployments → ⋮ → Redeploy* pulls the latest commit of the watched branch.
3. **Is the server yours?** Open `https://<your-domain>/healthz` → it must return `ok`.
   A 404 means the deployment is not running `server.js`.
4. **Is the build new?** The page `<title>` should be `A Private Portrait`
   (the old build said `MISS LAIBA`). Hard-refresh with `Ctrl/Cmd + Shift + R`.
5. **Logs.** *Deployments → View Logs* should print `Miss Laiba is live on http://0.0.0.0:<port>`.

## What is public

`server.js` serves only the page's own files:

    index.html  style.css  lock.js  animated-ascii.js  tribute.js
    portrait.js  face-tracking.js  my-portrait.js

`README.md`, `DEPLOY.md`, `tools/`, `package.json`, `server.js`, `.git/` and dotfiles return **404**,
and path traversal is blocked. The portrait stays AES-encrypted inside `my-portrait.js`; the access
code never leaves the browser.

## Other hosts

Anything that runs `npm start` on a `$PORT` works the same way — Render, Fly.io, a VPS, or a container:

    FROM node:20-alpine
    WORKDIR /app
    COPY . .
    ENV PORT=8080
    EXPOSE 8080
    CMD ["node", "server.js"]
