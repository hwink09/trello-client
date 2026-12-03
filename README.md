# Trello Client

A React frontend for managing Kanban boards, lists, and cards. It supports drag-and-drop, board search, Markdown card descriptions, and real-time invitations.

## Requirements and stack

- Node.js 24.x and npm
- React 19, Vite 8, and JavaScript with ESM
- Material UI 9 and Emotion 11
- Redux Toolkit 2, React Redux 9, and Redux Persist 6
- React Router 7, Axios 1, and Socket.IO Client 4

## Local development

From the repository root, install dependencies and copy the environment example into a development-only file.

```sh
npm install --strict-peer-deps
cp .env.example .env.development.local
npm run dev
```

In PowerShell, use `Copy-Item .env.example .env.development.local` for the copy step. Start the backend on `http://localhost:8017` and open the URL printed by Vite.

## Backend configuration

`VITE_API_URL` is the public backend base URL shared by Axios and Socket.IO. Vite requires it when starting development or building the app and embeds it into the client bundle. Keep credentials and backend secrets out of `VITE_` variables. Restart the dev server or rebuild after changing the value.

| Environment            | Where to configure it                     | Value                                      |
| ---------------------- | ----------------------------------------- | ------------------------------------------ |
| Local development      | `.env.development.local`                  | `http://localhost:8017`                    |
| Local production build | `.env.production.local`                   | `https://hwink-trello-server.onrender.com` |
| Vercel production      | Environment Variables in Project Settings | `https://hwink-trello-server.onrender.com` |

Set the variable in Vercel's Preview environment too if you use preview deployments. The backend must allow the frontend origin for credentialed HTTP requests and Socket.IO connections. [Vite environment variables](https://v8.vite.dev/guide/env-and-mode) and [Vercel environment settings](https://vercel.com/docs/environment-variables)

## Production build and preview

After setting the production URL, run:

```sh
npm run build
npm run preview
```

Vite writes the production files to `dist/`. Preview serves that build locally using the URL embedded at build time.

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

Vitest discovers `*.test.js` only under `tests/`. Standalone password validation lives in `tests/unit/`. Login recovery and card-save tests live in `tests/integration/` and run in Node with an Axios adapter double and loopback API URL. Tests import app modules with the `~/` alias. V8 coverage is written to `coverage/`.

## Verification and invitations

- Verification links use `/account/verification?token=…&email=…`. The page replaces the query after capturing it in memory. A temporary request failure can be retried on the page. After a reload of the cleaned URL, reopen the email link or request a replacement. The app sets a no-referrer policy.
- Resend uses generic acknowledgement text. A `429` uses the API's exposed `Retry-After` header when available, with a local cooldown fallback for older APIs. Avatar and card cover pickers accept JPEG and PNG up to 10 MiB. The API validates the file contents.
- Invitation creation shows separate feedback for a new `201` and an existing pending `200`. The recipient's notification list loads with `GET /v1/invitations` even when the socket is offline. It merges new `BE_USER_INVITED_TO_BOARD` events by invitation ID and refreshes on socket connection or manual retry. Boards are accessible to owners and members for both stored board types.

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
