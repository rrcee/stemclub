# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Site content editor

The public site shares its existing page components with a private editor at
`/editors` (for example `https://stem.gps.ac.in/editors`). The editor is not
linked in the public navigation. Click the club logo in the black footer to
open the editor in a new tab, then enter the private PIN followed by the
editor passcode configured by the club administrator. An authenticated, eight-hour HTTP-only session is required
for all publishing and upload requests.

- Choose a page with **Go to page**. Click outlined text or an existing image
  to change it. Empty text and original-image restoration are supported.
- Use **Manage content** to add, change or remove projects, milestones, STEM
  areas and recent events. Events support up to twelve uploaded photos.
- Project illustrations and the three development/testing graphics retain
  their original slots and can be replaced with photos.
- The original site components, colours, type, navigation, card styling and
  animations are reused. **Preview** hides editing highlights.
- Changes are drafts in the editor until **Publish changes**. A visitor
  receives the published version from the server, including after refresh or
  from another device. **Discard** drops local unpublished changes; **Reload**
  fetches the newest version (including another editor's changes).
- Only edit content you have permission to publish, particularly photos of
  students. Uploads are compressed to JPEG and publicly viewable; removed
  images stop appearing on the website but are not automatically deleted from
  storage. Storage credentials and passcode are never sent to browsers.

### Production setup

The website is no longer a purely static app if editing is needed. Its default
content remains available if the content API is not configured. Editing fails
closed until both persistent storage and authentication are configured.

**Vercel:** Deploy from the `stem-club` repository subdirectory using the Vite
framework and normal build command. Connect a **public Vercel Blob** store to
the project (production environment only); this supplies a server-side
`BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID`. Add three server-only production
environment variables:

- `EDITOR_SHORTCUT_PIN`: the private four-digit PIN (first step).
- `EDITOR_PASSCODE`: the privately agreed club passcode (case-sensitive).
- `EDITOR_SESSION_SECRET`: a separate random secret of at least 32
  characters, e.g. generated with
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Redeploy after configuring these. Do not prefix any with `VITE_` or commit
their values. Because the editor uses shared secrets, choose strong credentials
and apply an IP-based rate-limit rule at the production gateway to
`POST /api/editor` (the API also throttles failed password attempts per
running instance). Change the session secret whenever the editor passcode is
rotated to revoke old sessions.

**Other Node hosts:** run `npm ci && npm run build` in the `stem-club`
directory, configure `EDITOR_SHORTCUT_PIN`, `EDITOR_PASSCODE`, `EDITOR_SESSION_SECRET`, and
`CMS_DATA_DIR` pointing to a writable **persistent** directory outside the
public web root, then run `npm start`. Set `NODE_ENV=production` and put the
server behind an HTTPS reverse proxy that preserves the original Host
header. Set `PORT` as required by the host. Do not use ephemeral disk on
serverless services; use the Blob adapter there.

**Local development:** copy `.env.example` to `.env.local`, fill in a
development-only PIN, passcode, random session secret and a local `CMS_DATA_DIR`
(e.g. `.cms-data`), then run `npm run dev`. Local changes are stored on disk
and do not affect production. Run `npm test` to verify the API and content
schema. Use the live editor's `/editors` route to verify visual editing.

The existing PDF magazine and video, animation artwork, routing, and actual
website design remain managed in source; visible editor content is editable
without changing these implementation files.

### Current production topology

The original website stays in the existing Vercel project. Its same-origin
`/api/editor` function proxies to the separate `stem-club-editor-api` Vercel
project when no local editor secrets or storage are configured. That backend
holds the passcode, session secret, and persistent public image/content Blob
store. Browser sessions remain scoped to the original website; the original
website never receives the storage credentials. Local development and
self-hosted installations continue using their own configured storage.


### Private footer entrance and two-step login

Click the circular STEM Club logo in the black footer of any public page.
The corresponding editor page opens in a new tab, leaving the public page
open. The club name beside the logo continues to link to Home. The former
right-click navigation logo shortcut has been removed.

The server verifies the PIN first and issues a five-minute signed challenge
cookie, which cannot upload or publish content. The editor password is then
required to exchange that challenge for a full eight-hour session. Direct
visits to any editor URL require both steps too; old one-step sessions and
the former shortcut API no longer grant access. Both steps have persistent
attempt budgets on Blob-enabled deployments. Published content and uploaded
photos are unaffected. Visitors still receive an optional Return to Home
link after 30 seconds on the public Events page.
