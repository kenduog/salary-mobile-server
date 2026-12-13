import { connectDB } from "../src/config/db.js";
import { getOpenApiSpec, resolveServerUrl } from "../src/config/swagger.js";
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
  repayDebt,
  updateDebt
} from "../src/services/debt.service.js";
import {
  createDebtPerson,
  deleteDebtPerson,
  listDebtPersons,
  updateDebtPerson
} from "../src/services/debtPerson.service.js";
import { adjustBalance, getDashboardMetrics } from "../src/services/dashboard.service.js";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction
} from "../src/services/transaction.service.js";
import {
  addFundEntriesBatch,
  addFundEntry,
  createFund,
  deleteFund,
  deleteFundEntry,
  listFunds,
  updateFund
} from "../src/services/fund.service.js";
import { fundBodySchema, fundEntriesBatchSchema, fundEntrySchema } from "../src/validations/fund.validation.js";
import { getAutoAllocateSetting, updateAutoAllocateSetting } from "../src/services/autoAllocate.service.js";
import { autoAllocateSchema } from "../src/validations/setting.validation.js";
import { createCategorySchema } from "../src/validations/category.validation.js";
import { createDebtSchema, repayDebtSchema } from "../src/validations/debt.validation.js";
import { createDebtPersonSchema } from "../src/validations/debtPerson.validation.js";
import { createTransactionSchema } from "../src/validations/transaction.validation.js";
import { adjustBalanceSchema } from "../src/validations/dashboard.validation.js";
import { HttpError } from "../src/utils/httpError.js";
import { serializeError } from "../src/utils/serializeError.js";
import { docsHtml } from "./docs.js";
import { json, matchIdRoute, normalizePath, parseBody, text } from "./http.js";

function validateBody(schema, body) {
  const result = schema.safeParse(body);

  if (!result.success) {
    throw new HttpError(400, "Validation failed", {
      errors: result.error.flatten()
    });
  }

  return result.data;
}

export default async function handler({ req, res, log, error }) {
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
      const serverUrl = resolveServerUrl({
        headers: req.headers,
        host: req.host,
        protocol: req.scheme
      });
      return json(res, getOpenApiSpec(serverUrl));
    }

    if (path === "/api/health") {
      return json(res, { success: true, message: "Server is running" });
    }

    if (path === "/favicon.ico") {
      return text(res, "", 204);
    }

    if (path === "/api/categories" && method === "GET") {
      await connectDB();
      return json(res, { success: true, data: await listCategories() });
    }

    if (path === "/api/categories" && method === "POST") {
      await connectDB();
      const body = validateBody(createCategorySchema, parseBody(req));
      const data = await createCategory(body);
      return json(res, { success: true, data, message: "Category created" }, 201);
    }

    const categoryId = matchIdRoute(path, "/api/categories");
    if (categoryId && method === "PUT") {
      await connectDB();
      const body = validateBody(createCategorySchema, parseBody(req));
      const data = await updateCategory(categoryId, body);
      return json(res, { success: true, data, message: "Category updated" });
    }

    if (categoryId && method === "DELETE") {
      await connectDB();
      await deleteCategory(categoryId);
      return json(res, { success: true, message: "Category deleted" });
    }

    if (path === "/api/debt-persons" && method === "GET") {
      await connectDB();
      return json(res, { success: true, data: await listDebtPersons() });
    }

    if (path === "/api/debt-persons" && method === "POST") {
      await connectDB();
      const body = validateBody(createDebtPersonSchema, parseBody(req));
      const data = await createDebtPerson(body);
      return json(res, { success: true, data, message: "Debt person created" }, 201);
    }

    const debtPersonId = matchIdRoute(path, "/api/debt-persons");
    if (debtPersonId && method === "PUT") {
      await connectDB();
      const body = validateBody(createDebtPersonSchema, parseBody(req));
      const data = await updateDebtPerson(debtPersonId, body);
      return json(res, { success: true, data, message: "Debt person updated" });
    }

    if (debtPersonId && method === "DELETE") {
      await connectDB();
      await deleteDebtPerson(debtPersonId);
      return json(res, { success: true, message: "Debt person deleted" });
    }

    if (path === "/api/debts/report/summary" && method === "GET") {
      await connectDB();
      return json(res, { success: true, data: await getDebtSummary() });
    }

    if (path === "/api/debts" && method === "GET") {
      await connectDB();
      return json(res, { success: true, data: await listDebts(req.query || {}) });
    }

    if (path === "/api/debts" && method === "POST") {
      await connectDB();
      const body = validateBody(createDebtSchema, parseBody(req));
      const data = await createDebt(body);
      return json(res, { success: true, data, message: "Debt created" }, 201);
    }

    const debtRepayMatch = path.match(/^\/api\/debts\/([^/]+)\/repay$/);
    if (debtRepayMatch && method === "POST") {
      await connectDB();
      const body = validateBody(repayDebtSchema, parseBody(req));
      const data = await repayDebt(debtRepayMatch[1], body);
      return json(res, { success: true, data, message: "Debt repayment recorded" });
    }

    const debtId = matchIdRoute(path, "/api/debts");
    if (debtId && method === "PUT") {
      await connectDB();
      const body = validateBody(createDebtSchema, parseBody(req));
      const data = await updateDebt(debtId, body);
      return json(res, { success: true, data, message: "Debt updated" });
    }

    if (debtId && method === "DELETE") {
      await connectDB();
      await deleteDebt(debtId, { withTransactions: req.query?.withTransactions === "true" });
      return json(res, { success: true, message: "Debt deleted" });
    }

    if (path === "/api/transactions" && method === "GET") {
      await connectDB();
      return json(res, { success: true, data: await listTransactions(req.query || {}) });
    }

    if (path === "/api/transactions" && method === "POST") {
      await connectDB();
      const body = validateBody(createTransactionSchema, parseBody(req));
      const data = await createTransaction(body);
      return json(res, { success: true, data, message: "Transaction created" }, 201);
    }

    const transactionId = matchIdRoute(path, "/api/transactions");
    if (transactionId && method === "PUT") {
      await connectDB();
      const body = validateBody(createTransactionSchema, parseBody(req));
      const data = await updateTransaction(transactionId, body);
      return json(res, { success: true, data, message: "Transaction updated" });
    }

    if (transactionId && method === "DELETE") {
      await connectDB();
      await deleteTransaction(transactionId);
      return json(res, { success: true, message: "Transaction deleted" });
    }

    if (path === "/api/dashboard/balance" && method === "POST") {
      await connectDB();
      const body = validateBody(adjustBalanceSchema, parseBody(req));
      const data = await adjustBalance(body);
      return json(res, { success: true, data, message: "Balance adjusted" });
    }

    if (path === "/api/dashboard" && method === "GET") {
      await connectDB();
      const now = new Date();
      const year = req.query?.year || now.getFullYear();
      const month = req.query?.month || now.getMonth() + 1;
      const data = await getDashboardMetrics(year, month);
      return json(res, { success: true, data });
    }

    if (path === "/api/settings/auto-allocate" && method === "GET") {
      await connectDB();
      return json(res, { success: true, data: await getAutoAllocateSetting() });
    }

    if (path === "/api/settings/auto-allocate" && method === "PUT") {
      await connectDB();
      const data = await updateAutoAllocateSetting(validateBody(autoAllocateSchema, parseBody(req)));
      return json(res, { success: true, data });
    }

    if (path === "/api/funds" || path.startsWith("/api/funds/")) {
      // /api/funds, /api/funds/entries/batch, /api/funds/:id, /api/funds/:id/entries[/:entryId]
      const parts = path.split("/").slice(3);
      await connectDB();

      if (parts.length === 0 && method === "GET") {
        return json(res, { success: true, data: await listFunds() });
      }
      if (parts.length === 0 && method === "POST") {
        const data = await createFund(validateBody(fundBodySchema, parseBody(req)));
        return json(res, { success: true, data, message: "Fund created" }, 201);
      }
      if (parts.length === 2 && parts[0] === "entries" && parts[1] === "batch" && method === "POST") {
        const data = await addFundEntriesBatch(validateBody(fundEntriesBatchSchema, parseBody(req)));
        return json(res, { success: true, data }, 201);
      }
      if (parts.length === 1 && method === "PUT") {
        const data = await updateFund(parts[0], validateBody(fundBodySchema, parseBody(req)));
        return json(res, { success: true, data, message: "Fund updated" });
      }
      if (parts.length === 1 && method === "DELETE") {
        await deleteFund(parts[0]);
        return json(res, { success: true, message: "Fund deleted" });
      }
      if (parts.length === 2 && parts[1] === "entries" && method === "POST") {
        const data = await addFundEntry(parts[0], validateBody(fundEntrySchema, parseBody(req)));
        return json(res, { success: true, data }, 201);
      }
      if (parts.length === 3 && parts[1] === "entries" && method === "DELETE") {
        const data = await deleteFundEntry(parts[0], parts[2]);
        return json(res, { success: true, data });
      }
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
}
