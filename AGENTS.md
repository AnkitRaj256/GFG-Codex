# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express POS and Khata ledger application. `server.js` starts the app and mounts the API; `config.js` holds shop, tax, coupon, and inventory settings. Keep HTTP handlers in `routes/` and business logic in `lib/` (for example, checkout totals in `lib/pricing.js`). The browser UI lives in `public/` (`index.html`, `js/app.js`, and `css/style.css`). `data/db.json` is the runtime JSON store; `docs/` contains project documentation and diagrams. There is no separate test directory in this repository.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; open `http://localhost:3000` by default. Set `PORT` to choose another port.
- `npm test` currently exits with `Error: no test specified`; it is not a working test suite. No build or lint command is configured.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: use `require`/`module.exports`, two-space indentation, semicolons, and single-quoted strings. Use camelCase for variables and functions, and descriptive filenames such as `pricing.js` or `orders.js`. Keep route-specific request and response handling in `routes/`; put reusable calculations and data operations in `lib/`. There is no formatter or linter configured, so keep changes consistent with nearby code.

## Testing Guidelines

No test framework, coverage target, or test naming convention is configured. For changes to checkout, tax, inventory, or Khata behavior, manually verify the affected API and UI paths and inspect the resulting order data. Pay particular attention to keeping checkout totals and printable invoice figures consistent. Do not describe `npm test` as passing until a real suite replaces the placeholder.

## Commit & Pull Request Guidelines

Git history was not available in this checkout, so no repository-specific commit convention could be confirmed. Use concise imperative commit subjects (for example, `Fix Khata order cancellation`). Pull requests should explain the user-visible change, list relevant manual checks, link related issues when available, and include screenshots for browser UI changes.

## Security & Data Handling

Do not commit real customer or transaction data. `data/db.json` is writable application data; preserve a backup before any manual edits. `config.js` contains an admin key and shop details, so review changes there carefully and do not expose production credentials in commits.
