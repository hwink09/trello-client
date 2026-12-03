# Frontend development

- Use Node.js 24.x, npm, JavaScript with ESM, React 19, Vite 8, Material UI 9, React Router 7, and Redux Toolkit 2.
- Keep route screens in `src/pages`, reusable components in `src/components`, API calls in `src/apis`, slices in `src/redux`, and shared helpers in the existing `src/utils`, `src/customHooks`, or `src/customLibs` directories. Use PascalCase for components and camelCase for functions and utilities. Keep existing route filenames and the `~/` alias for `src`.
- Use function components and hooks. Keep hook dependencies accurate and follow the project ESLint and Prettier settings. Preserve existing business logic, including authentication and board interactions.
- Use Material UI components, theme tokens, and `sx` for local styling. Keep shared theme settings in `src/theme.js`.
- Use Redux Toolkit slices, selectors, and async thunks for shared state. Keep component-specific state local and preserve the existing persistence configuration.
- Use the shared `VITE_API_URL` for Axios and Socket.IO. Keep cookie and refresh handling in the existing authorized Axios client. Keep backend secrets out of client variables and commits.
- Use the existing loading indicators for pending requests and surface actionable errors through the established field or toast patterns. Avoid duplicate error notifications and keep frontend logging minimal.
- Use Vitest for all unit and integration tests. Place `*.test.js` suites under `tests/unit/` or `tests/integration/` and use the `~/` alias for application imports. Use React Testing Library with jsdom when a test needs the DOM.
- Validate changes with `npm test`, `npm run lint`, `npm run format:check`, and `npm run build` as applicable. Use `npm install --strict-peer-deps`, `npm ls`, and `npm audit` when reviewing dependency changes. Smoke-test affected workflows with `npm run dev` and `npm run preview`.
- Prefer small changes using existing modules. Add folders and dependencies only when needed.
- Automatically commit completed phases with Conventional Commits after validation. Stage only phase changes. Never commit secrets or unrelated user changes. Never push or deploy without explicit authorization.
