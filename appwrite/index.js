import { connectDB } from "../src/config/db.js";
import { getOpenApiSpec } from "../src/config/swagger.js";
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory
} from "../src/services/category.service.js";
import {
  createDebt,
  deleteDebt,
  getDebtSummary,
  listDebts,
  updateDebt
} from "../src/services/debt.service.js";
import {
  createDebtPerson,
  deleteDebtPerson,
  listDebtPersons,
  updateDebtPerson
} from "../src/services/debtPerson.service.js";
import { getDashboardMetrics } from "../src/services/dashboard.service.js";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction
} from "../src/services/transaction.service.js";
import { createCategorySchema } from "../src/validations/category.validation.js";
import { createDebtSchema } from "../src/validations/debt.validation.js";
import { createDebtPersonSchema } from "../src/validations/debtPerson.validation.js";
import { createTransactionSchema } from "../src/validations/transaction.validation.js";
import { HttpError } from "../src/utils/httpError.js";
import { serializeError } from "../src/utils/serializeError.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.CLIENT_URL || "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With, x-appwrite-user-jwt",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS"
};

const docsHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Personal Finance API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body { margin: 0; background: #f5f7fb; }
      #swagger-ui { max-width: 1200px; margin: 0 auto; }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.ui = SwaggerUIBundle({
        url: "./docs.json",
        dom_id: "#swagger-ui"
      });
    </script>
  </body>
</html>`;

function withCors(headers = {}) {
  return {
    ...corsHeaders,
    ...headers
  };
}

function json(res, body, statusCode = 200, headers = {}) {
  return res.json(body, statusCode, withCors(headers));
}

function text(res, body, statusCode = 200, headers = {}) {
  return res.text(body, statusCode, withCors(headers));
}

function normalizePath(path) {
  if (!path) {
    return "/";
  }

  return path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
}

function validateBody(schema, body) {
  const result = schema.safeParse(body);

  if (!result.success) {
    throw new HttpError(400, "Validation failed", {
      errors: result.error.flatten()
    });
  }

  return result.data;
}

function parseBody(req) {
  if (!req.bodyText) {
    return {};
  }

  const contentType = req.headers["content-type"] || "";

  if (contentType.includes("application/json")) {
    return req.bodyJson || {};
  }

  return {};
}

function matchIdRoute(path, prefix) {
  if (!path.startsWith(`${prefix}/`)) {
    return null;
  }

  const id = path.slice(prefix.length + 1);
  return id || null;
}

export default async ({ req, res, log, error }) => {
  const method = req.method.toUpperCase();
  const path = normalizePath(req.path);

  if (method === "OPTIONS") {
    return text(res, "", 204);
  }

  try {
    if (path === "/") {
      return json(res, {
        success: true,
        message: "Personal Finance API is running on Appwrite",
        docs: "/api/docs",
        health: "/api/health"
      });
    }

    if (path === "/api/docs") {
      return text(res, docsHtml, 200, {
        "Content-Type": "text/html; charset=utf-8"
      });
    }

    if (path === "/api/docs.json") {
      const serverUrl = `${req.scheme || "https"}://${req.host}`;
      return json(res, getOpenApiSpec(serverUrl));
    }

    if (path === "/api/health") {
      return json(res, { success: true, message: "Server is running" });
    }

    await connectDB();

    if (path === "/api/categories" && method === "GET") {
      return json(res, { success: true, data: await listCategories() });
    }

    if (path === "/api/categories" && method === "POST") {
      const body = validateBody(createCategorySchema, parseBody(req));
      const data = await createCategory(body);
      return json(res, { success: true, data, message: "Category created" }, 201);
    }

    const categoryId = matchIdRoute(path, "/api/categories");
    if (categoryId && method === "PUT") {
      const body = validateBody(createCategorySchema, parseBody(req));
      const data = await updateCategory(categoryId, body);
      return json(res, { success: true, data, message: "Category updated" });
    }

    if (categoryId && method === "DELETE") {
      await deleteCategory(categoryId);
      return json(res, { success: true, message: "Category deleted" });
    }

    if (path === "/api/debt-persons" && method === "GET") {
      return json(res, { success: true, data: await listDebtPersons() });
    }

    if (path === "/api/debt-persons" && method === "POST") {
      const body = validateBody(createDebtPersonSchema, parseBody(req));
      const data = await createDebtPerson(body);
      return json(res, { success: true, data, message: "Debt person created" }, 201);
    }

    const debtPersonId = matchIdRoute(path, "/api/debt-persons");
    if (debtPersonId && method === "PUT") {
      const body = validateBody(createDebtPersonSchema, parseBody(req));
      const data = await updateDebtPerson(debtPersonId, body);
      return json(res, { success: true, data, message: "Debt person updated" });
    }

    if (debtPersonId && method === "DELETE") {
      await deleteDebtPerson(debtPersonId);
      return json(res, { success: true, message: "Debt person deleted" });
    }

    if (path === "/api/debts/report/summary" && method === "GET") {
      return json(res, { success: true, data: await getDebtSummary() });
    }

    if (path === "/api/debts" && method === "GET") {
      return json(res, { success: true, data: await listDebts(req.query || {}) });
    }

    if (path === "/api/debts" && method === "POST") {
      const body = validateBody(createDebtSchema, parseBody(req));
      const data = await createDebt(body);
      return json(res, { success: true, data, message: "Debt created" }, 201);
    }

    const debtId = matchIdRoute(path, "/api/debts");
    if (debtId && method === "PUT") {
      const body = validateBody(createDebtSchema, parseBody(req));
      const data = await updateDebt(debtId, body);
      return json(res, { success: true, data, message: "Debt updated" });
    }

    if (debtId && method === "DELETE") {
      await deleteDebt(debtId);
      return json(res, { success: true, message: "Debt deleted" });
    }

    if (path === "/api/transactions" && method === "GET") {
      return json(res, { success: true, data: await listTransactions(req.query || {}) });
    }

    if (path === "/api/transactions" && method === "POST") {
      const body = validateBody(createTransactionSchema, parseBody(req));
      const data = await createTransaction(body);
      return json(res, { success: true, data, message: "Transaction created" }, 201);
    }

    const transactionId = matchIdRoute(path, "/api/transactions");
    if (transactionId && method === "PUT") {
      const body = validateBody(createTransactionSchema, parseBody(req));
      const data = await updateTransaction(transactionId, body);
      return json(res, { success: true, data, message: "Transaction updated" });
    }

    if (transactionId && method === "DELETE") {
      await deleteTransaction(transactionId);
      return json(res, { success: true, message: "Transaction deleted" });
    }

    if (path === "/api/dashboard" && method === "GET") {
      const now = new Date();
      const year = req.query?.year || now.getFullYear();
      const month = req.query?.month || now.getMonth() + 1;
      const data = await getDashboardMetrics(year, month);
      return json(res, { success: true, data });
    }

    return json(
      res,
      {
        success: false,
        message: "Route not found"
      },
      404
    );
  } catch (err) {
    if (err?.statusCode >= 500) {
      error(err.stack || err.message || String(err));
    } else {
      log(err.message || String(err));
    }

    const response = serializeError(err);
    return json(res, response.body, response.statusCode);
  }
};
