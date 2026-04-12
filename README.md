# Personal Finance Server

Backend API for the salary mobile personal finance scope:

- Transactions
- Debt people
- Debts
- Dashboard summary

The backend intentionally excludes payroll, OT, salary calculation, and related logic.

## Structure

```text
server/
  src/
    config/
    controllers/
    middlewares/
    models/
    routes/
    services/
    utils/
    validations/
    app.js
  scripts/
    data/
    migrateFromJson.js
    seedCategories.js
  .env.example
  server.js
  package.json
```

## Setup

1. Update `server/.env` or copy from `server/.env.example`.
2. Replace `<db_password>` in `MONGODB_URI`.
3. Start the API:

```bash
npm run dev
```

Health check:

```http
GET /api/health
```

Swagger UI:

```text
http://localhost:4000/api/docs
```

Root info:

```text
http://localhost:4000/
```

## Endpoints

### Categories

`GET /api/categories`

`POST /api/categories`

Body:

```json
{
  "name": "Tien dien",
  "type": "expense"
}
```

`PUT /api/categories/:id`

`DELETE /api/categories/:id`

Delete is blocked when the category is used by any transaction.

### Debt Persons

`GET /api/debt-persons`

`POST /api/debt-persons`

Body:

```json
{
  "name": "Nguyen Van A"
}
```

`PUT /api/debt-persons/:id`

`DELETE /api/debt-persons/:id`

Delete is blocked when the person is referenced by any debt.

### Debts

`GET /api/debts`

Supported query params:

- `role`
- `personId`
- `fromDate`
- `toDate`

`POST /api/debts`

Body:

```json
{
  "personId": "680000000000000000000001",
  "role": "debtor",
  "amount": 1500000,
  "note": "Borrowed cash",
  "debtDate": "2026-04-12"
}
```

`PUT /api/debts/:id`

`DELETE /api/debts/:id`

`GET /api/debts/report/summary`

### Transactions

`GET /api/transactions`

Supported query params:

- `year`
- `month`

`POST /api/transactions`

Body:

```json
{
  "categoryId": "680000000000000000000002",
  "amount": 250000,
  "note": "Lunch",
  "date": "2026-04-12"
}
```

`PUT /api/transactions/:id`

`DELETE /api/transactions/:id`

### Dashboard

`GET /api/dashboard?year=2026&month=4`

Response shape:

```json
{
  "success": true,
  "data": {
    "totalIncome": 0,
    "totalExpense": 0,
    "balance": 0,
    "totalPeopleOweYou": 0,
    "totalYouOweOthers": 0,
    "debtNet": 0
  }
}
```

## Scripts

- `npm run dev`: run the API
- `npm start`: run with node
- `npm run seed:categories`: seed default categories
- `npm run migrate:json`: import legacy finance JSON from `scripts/data/personal_finance.json`
- `npm run package:appwrite`: create `code.tar.gz` for manual Appwrite Function deployment

`scripts/data/personal_payroll.json` is intentionally ignored.

## Deploy To Appwrite

This repo is prepared to deploy the API as one HTTP Appwrite Function while keeping the local Express server.

Key files:

- `appwrite/index.js`: Appwrite Function entrypoint
- `appwrite.config.json`: CLI deployment template
- `src/config/db.js`: shared MongoDB connection logic

### Option 1: Manual deploy from Appwrite Console

Recommended when you do not want to install Appwrite CLI.

1. In `server/`, run:

```bash
npm install
npm run package:appwrite
```

2. In Appwrite Console, create a new Function with:

- Runtime: `Node.js`
- Entrypoint: `appwrite/index.js`
- Build command: `npm install --omit=dev`
- Execute access: `Any`
- Timeout: `15` seconds

3. Add function variables:

- `MONGODB_URI`
- `CLIENT_URL`

4. Upload `code.tar.gz` as a manual deployment and activate it.

5. Open the generated function domain, then use:

- `/`
- `/api/health`
- `/api/docs`

### Option 2: Deploy with Appwrite CLI

Appwrite CLI flow from the official docs:

1. Install the CLI.
2. Log in to Appwrite.
3. Run `appwrite init functions`.
4. Update `appwrite.config.json` with your real `projectId`, `endpoint`, and function `$id`.
5. Run `appwrite push functions` from the `server/` directory.

The prepared config uses:

- Entry point: `appwrite/index.js`
- Commands: `npm install --omit=dev`
- Path: `.`

### Appwrite Notes

- The deployed function serves the same REST API paths as local Express.
- Swagger UI is available on `/api/docs` in Appwrite as well.
- MongoDB Atlas credentials should be stored in Appwrite Function variables, not hardcoded in source files.
