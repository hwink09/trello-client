# Trello Client

A React frontend for managing Kanban boards, columns, and cards. It connects to the [Trello API](https://github.com/hwink09/trello-server) for accounts, board data, uploads, and invitations.

- Move cards and reorder columns by dragging or with keyboard-operable move controls.
- Search and paginate boards, write Markdown descriptions and comments, and upload JPEG or PNG covers and avatars.
- Receive board invitations in the notification list and reconcile missed invitations when Socket.IO reconnects.
- Use light, dark, or system color mode.

## Requirements and stack

- Node.js 24.x and npm
- React 19, Vite 8, and JavaScript with ESM
- Material UI 9 and Emotion 11
- Redux Toolkit 2, React Redux 9, and Redux Persist 6
- React Router 7, Axios 1, and Socket.IO Client 4

## Local development

From the repository root, install dependencies and copy the environment example into a development-only file.

```sh
npm ci
cp .env.example .env.development.local
npm run dev
```

In PowerShell, use `Copy-Item .env.example .env.development.local` for the copy step. Start the [companion API](https://github.com/hwink09/trello-server#local-development) on `http://localhost:8017` with a disposable database. Open Vite's printed URL. Use the same hostname in both frontend and backend URLs, and keep the Vite origin aligned with the API's `WEBSITE_DOMAIN_DEV`.

## Backend configuration

`VITE_API_URL` is the public backend base URL shared by Axios and Socket.IO. Vite requires it when starting development or building the app and embeds it into the client bundle. Keep credentials and backend secrets out of `VITE_` variables. Restart the dev server or rebuild after changing the value.

| Environment            | Where to configure it                     | Value                          |
| ---------------------- | ----------------------------------------- | ------------------------------ |
| Local development      | `.env.development.local`                  | `http://localhost:8017`        |
| Isolated build preview | `.env.production.local`                   | `http://localhost:8017`        |
| Vercel production      | Environment Variables in Project Settings | HTTPS URL of the companion API |

Set the variable in Vercel's Preview environment too if you use preview deployments. The backend must allow the frontend origin for credentialed HTTP requests and Socket.IO connections. [Vite environment variables](https://v8.vite.dev/guide/env-and-mode) and [Vercel environment settings](https://vercel.com/docs/environment-variables)

## Production build and preview

Set the API URL for the build you want to preview. Use the loopback API for local verification.

```sh
npm run build
npm run preview
```

Vite writes to `dist/`. Preview serves those files with the API URL embedded at build time. For a local preview, set the API's development frontend origin to the printed preview origin, typically `http://localhost:4173`.

On Vercel, use Node.js 24.x, `npm ci`, `npm run build`, and output directory `dist`. The checked-in `vercel.json` rewrites SPA routes and applies a no-referrer header to the verification route. Verify a direct board or verification URL, signed-in refresh and logout, and Socket.IO delivery on the actual origins before release. The API permits one frontend origin per build mode, so a preview domain needs a matching isolated API.

## Application structure

| Path                                       | Responsibility                                 |
| ------------------------------------------ | ---------------------------------------------- |
| `src/App.jsx`                              | Route loading and the authenticated route gate |
| `src/pages/`                               | Boards, authentication, settings, and errors   |
| `src/components/`                          | App bar, card dialog, forms, and feedback      |
| `src/redux/`                               | Board, card, user, and notification state      |
| `src/apis/`, `src/utils/authorizeAxios.js` | Credentialed requests and session refresh      |
| `src/socketClient.js`                      | Cookie-authenticated invitation connection     |
| `src/theme.js`                             | Shared MUI theme and color schemes             |
| `tests/`                                   | Vitest unit and integration suites             |

The route loads the active board into Redux. Drag and non-drag moves share an optimistic save path and reread the persisted order on failure. The card dialog reads the current board record, and edits to one card are saved in request order. The Markdown dependency loads when a stored description needs rendering or the editor opens.

## Commands

| Command                 | Purpose                                |
| ----------------------- | -------------------------------------- |
| `npm run dev`           | Start Vite with hot updates            |
| `npm run build`         | Build production assets in `dist/`     |
| `npm run preview`       | Serve the local production build       |
| `npm test`              | Run Vitest once                        |
| `npm run test:watch`    | Watch tests with Vitest                |
| `npm run test:coverage` | Generate Vitest V8 coverage            |
| `npm run lint`          | Run ESLint with zero warnings allowed  |
| `npm run lint:fix`      | Apply available ESLint fixes           |
| `npm run format`        | Format supported files with Prettier   |
| `npm run format:check`  | Check formatting without writing files |

Vitest discovers `*.test.js` only under `tests/`. Unit tests cover validation, movement and form helpers. Integration tests use Axios and Socket.IO doubles or render component markup in Node. V8 coverage is written to `coverage/`. For a focused run, use `npm test -- tests/integration/boardOrdering.test.js`.

## Verification and invitations

- Verification links use `/account/verification?token=…&email=…`. The page replaces the query after capturing it in memory. A temporary request failure can be retried on the page. After a reload of the cleaned URL, reopen the email link or request a replacement. The app sets a no-referrer policy.
- Resend uses generic acknowledgement text. A `429` uses the API's exposed `Retry-After` header when available, with a local cooldown fallback for older APIs. Avatar and card cover pickers accept JPEG and PNG up to 10 MiB. The API validates the file contents.
- Invitation creation shows separate feedback for a new `201` and an existing pending `200`. The recipient's notification list loads with `GET /v1/invitations` even when the socket is offline. It merges new `BE_USER_INVITED_TO_BOARD` events by invitation ID and refreshes on socket connection or manual retry. Boards are accessible to owners and members for both stored board types.

## Session behavior and limitations

- Axios sends cookies with requests. An expired access JWT returns `410`, which triggers one shared refresh through `GET /v1/users/refresh_token`. The UI clears account state when the session is no longer usable. Redux Persist stores a limited display profile. Cookies are issued by the API and remain HttpOnly.
- Live board edits are saved through REST. Socket.IO carries invitation events. Separate sessions can still supersede each other's valid reorder of the same items.
- The client accepts avatar and card-cover images. Generic attachments, templates and automation are outside the supported workflows.
- Isolated browser checks covered card movement, comments, contrast and narrow error pages. Deployed browser cookies, invitations behind the hosting proxy, and provider behavior still need release-environment verification.

## License

```
Copyright (c) 2025 hwink

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
