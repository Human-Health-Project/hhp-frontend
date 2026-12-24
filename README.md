# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Testing

Two kinds of tests run on every pull request into `staging` (Frontend CI). A failing test fails the PR.

| Command | What it runs |
| --- | --- |
| `npm test` | Component tests: Vitest + React Testing Library in jsdom. Fast, no browser. |
| `npm run test:watch` | The same, re-running as you edit. |
| `npm run test:e2e` | Browser tests: Playwright (Chromium) against the static export in `out/`. Run `npm run build` first. |

First time running the browser tests on your machine: `npx playwright install chromium`.

**Where tests go**
- Component tests sit next to the component they test, named `<Component>.test.jsx` (for example `src/views/Intern.test.jsx`).
- Browser tests go in `tests/`, named `<area>.spec.js`. Import `test`, `expect` and `mockApi` from `tests/fixtures.js`, not from `@playwright/test`.
- Component test setup (mocks shared by every component test) is in `vitest.setup.js`.

**Rules**
- Tests never call the real Laravel API, Firebase or Stripe. In component tests, mock `@/services/api` with `vi.mock` (see `src/views/StopType2Diabetes.test.jsx`); an unmocked `fetch` fails the test. In browser tests, `tests/fixtures.js` answers every request outside the local server with an empty response; use `mockApi(page, "/contact", { status, body })` to give an API call a reply and record what the page sent.
- Test what a visitor sees and does (labels, roles, link targets), not class names or internal state.
- When you change a page, add or update a test for it.
