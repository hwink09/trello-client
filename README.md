# Hwink Trello

A Kanban workspace for organizing work into boards, columns, and cards and collaborating with invited teammates.

![React 19](https://img.shields.io/badge/React-19-087EA4)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF)
![Material UI 9](https://img.shields.io/badge/Material%20UI-9-007FFF)
![Redux Toolkit 2](https://img.shields.io/badge/Redux%20Toolkit-2-764ABC)

[Live demo](https://hwink-trello-web-six.vercel.app) · [Backend repository](https://github.com/hwink09/trello-server)

## Overview

Hwink Trello is a React single-page app for planning and tracking work. Create a board, arrange tasks as they move through columns, and use card descriptions and comments to keep context in one place. The companion API handles accounts, board data, image uploads, and invitations.

## Features

- **Boards and columns** — Create boards, find them by title, and browse paginated results. Add, rename, reorder, and delete columns.
- **Card management** — Create, edit, and delete cards. Reorder cards within a column or move them across columns using mouse, touch, or keyboard drag-and-drop. The card dialog and column menus also offer move controls.
- **Card details** — Write Markdown descriptions, post comments, manage card members, and upload cover images.
- **Board invitations** — Invite teammates by email and accept or decline invitations from the notification menu. New invitations can arrive in real time, and the list refreshes when the connection returns.
- **Accounts and appearance** — Register, verify an email address, request a replacement verification link, and sign in. Update your display name, avatar, or password in Settings. Use compact navigation on narrower screens and choose light, dark, or system color mode.

## Tech stack

| Area                     | Technology                                        |
| ------------------------ | ------------------------------------------------- |
| Application and routing  | React, JavaScript (ES modules), React Router      |
| UI and interactions      | Material UI, Emotion, dnd-kit, React Toastify     |
| State                    | Redux Toolkit, React Redux, Redux Persist         |
| Forms and validation     | React Hook Form and shared client-side validators |
| Markdown                 | uiw React Markdown Editor and rehype-sanitize     |
| API and real-time events | Axios for REST, Socket.IO Client for invitations  |
| Build and checks         | Vite, Vitest with V8 coverage, ESLint, Prettier   |

## Architecture

- **Routing and state** — React Router loads screens on demand and waits for session restoration before opening protected board and settings routes. Redux Toolkit manages the active board, card selection, user session, and notifications. Redux Persist caches a limited display profile. [Route configuration](src/App.jsx)
- **REST and authentication** — Board and card changes go through the companion REST API, which enforces session and resource permissions. Axios makes credentialed requests using HttpOnly cookies issued by the API. When the access token expires, concurrent requests share one refresh and each affected request retries once. Card and column moves update the board optimistically and reread the saved order if a write fails.
- **Real-time invitations** — An authenticated Socket.IO connection delivers new invitations. The notification list loads through REST and reconciles missed invitations on reconnect.

## Project structure

```text
src/
├── apis/          REST API functions
├── assets/        Icons and illustrations
├── components/    App bar, card dialogs, forms, and shared feedback
├── pages/         Board, authentication, settings, and error screens
├── redux/         Store, slices, and async thunks
├── utils/         Axios configuration, validators, and shared helpers
├── socketClient.js
└── theme.js
tests/
├── integration/
└── unit/
```

## Getting started

You’ll need Git, Node.js 24.x, npm, and a running [companion API](https://github.com/hwink09/trello-server#local-development).

```sh
git clone https://github.com/hwink09/trello-client.git
cd trello-client
npm ci
cp .env.example .env.development.local
```

In PowerShell, use `Copy-Item .env.example .env.development.local` for the copy step. The example points to `http://localhost:8017`. Use the same hostname for the frontend and API during local development, and set the API’s `WEBSITE_DOMAIN_DEV` to the exact frontend origin, typically `http://localhost:5173`.

```sh
npm run dev
```

Open the URL Vite prints. To build and preview locally, copy [.env.example](.env.example) to `.env.production.local` and set the API URL for that build.

```sh
npm run build
npm run preview
```

Vite writes the build to `dist/`. When previewing against the local API, set `WEBSITE_DOMAIN_DEV` to the printed preview origin, typically `http://localhost:4173`.

## Environment variables

| Variable       | Purpose                                         | Local example           |
| -------------- | ----------------------------------------------- | ----------------------- |
| `VITE_API_URL` | Public backend base URL for Axios and Socket.IO | `http://localhost:8017` |

Vite requires this value for development and builds. It embeds the value in the client bundle, so keep secrets on the backend. Restart Vite or rebuild after changing it.

## Available scripts

| Command                 | Purpose                                      |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Start the Vite development server            |
| `npm run build`         | Build production assets into `dist/`         |
| `npm run preview`       | Serve the existing production build locally  |
| `npm test`              | Run the Vitest suite once                    |
| `npm run test:watch`    | Run Vitest in watch mode                     |
| `npm run test:coverage` | Generate a V8 coverage report in `coverage/` |
| `npm run lint`          | Run ESLint with zero warnings allowed        |
| `npm run lint:fix`      | Run ESLint and apply available fixes         |
| `npm run format`        | Format supported files with Prettier         |
| `npm run format:check`  | Check formatting without writing files       |

Vitest discovers unit and integration suites under `tests/`. For a focused run, use `npm test -- tests/integration/boardOrdering.test.js`.

## Deployment

- Import this repository in Vercel with the **Vite** preset. Use Node.js 24.x, `npm ci` to install, `npm run build` to build, and `dist` as the output directory.
- Set `VITE_API_URL` to the backend’s HTTPS base URL in the Vercel **Production** environment. Configure it in **Preview** too if you use preview deployments. Redeploy to pick up changes.
- Set `WEBSITE_DOMAIN_PRODUCTION` on the production API to the exact Vercel frontend origin. The API allows one frontend origin per server mode for credentialed HTTP requests and Socket.IO. Use a matching API environment for a separate preview origin.
- The checked-in Vercel configuration rewrites SPA routes to `index.html` for direct links and sets `Referrer-Policy: no-referrer` on `/account/verification`. [Vercel configuration](vercel.json)

## Related repository

[Hwink Trello API](https://github.com/hwink09/trello-server) provides the Express endpoints, MongoDB persistence, and Socket.IO server.

## Author

[hwink](https://github.com/hwink09)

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
