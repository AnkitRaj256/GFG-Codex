# ShopLedger

ShopLedger is a browser-based point-of-sale app for retail and wholesale billing. It combines product and stock tracking, GST-aware checkout, coupons, customer Khata credit and settlements, printable invoices, and reports.

## Run locally

Requirements: Node.js and npm.

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). In PowerShell, set another port with `$env:PORT='3100'; npm start`.

## Features

- Browse products and check sellable stock in the POS.
- Place cash or Khata orders with HSN-based GST and coupon discounts.
- View, search, filter, and cancel orders.
- Track customer balances and record Khata settlements.
- Print tax invoices and review GST reconciliation reports.

## Project map

- `server.js` — Express app, static UI, API routers, and printable invoice route.
- `routes/` — HTTP endpoints for products, orders, customers, and reports.
- `lib/` — inventory, pricing, GST, coupons, invoice, ledger, order, date, report, and JSON-store logic.
- `public/` — browser interface (`index.html`, `js/app.js`, `css/style.css`).
- `config.js` — shop details, tax slabs, coupons, and application settings.
- `data/db.json` — JSON data store for products, orders, customers, settlements, and audit history.

The JSON store is updated by the running app. Back it up before replacing or editing it. Configure the admin key and shop details in `config.js` appropriately before deployment.

## Tests

Run the Node.js test suite with:

```sh
node --test
```

The `npm test` script is currently a placeholder and does not run this suite.

## Main API routes

- `GET /api/products` and `GET /api/coupons`
- `GET /api/orders`, `POST /api/orders`, and `POST /api/orders/:id/cancel`
- `GET /api/customers` and `POST /api/customers/:id/settle`
- `GET /api/reports/dashboard`, `GET /api/reports/gst-reconciliation`, and `POST /api/pricing/preview`
- `GET /orders/:id/invoice` for a printable HTML invoice
