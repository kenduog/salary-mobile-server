const defaultServerUrl = `http://localhost:${process.env.PORT || 4000}`;

function getFirstHeaderValue(value) {
  if (Array.isArray(value)) {
    return value[0];
  }

  if (typeof value === "string") {
    return value.split(",")[0].trim();
  }

  return "";
}

function parseOrigin(value) {
  const rawValue = getFirstHeaderValue(value);

  if (!rawValue) {
    return null;
  }

  try {
    return new URL(rawValue);
  } catch {
    return null;
  }
}

function isLocalHost(host) {
  const hostname = host.split(":")[0].toLowerCase();
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

export function resolveServerUrl({ headers = {}, host = "", protocol = "" } = {}) {
  const originUrl =
    parseOrigin(headers.origin || headers.Origin) ||
    parseOrigin(headers.referer || headers.referrer || headers.Referer);

  if (originUrl && (!host || originUrl.host === host)) {
    return originUrl.origin;
  }

  if (host) {
    const resolvedProtocol = isLocalHost(host) ? protocol || "http" : "https";

    return `${resolvedProtocol}://${host}`;
  }

  return defaultServerUrl;
}

const sharedPaths = {
    "/": {
      get: {
        tags: ["Health"],
        summary: "Root API info",
        responses: {
          200: {
            description: "Server metadata"
          }
        }
      }
    },
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        responses: {
          200: {
            description: "Server is running"
          }
        }
      }
    },
    "/api/categories": {
      get: {
        tags: ["Categories"],
        summary: "List categories",
        responses: {
          200: {
            description: "Category list"
          }
        }
      },
      post: {
        tags: ["Categories"],
        summary: "Create category",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CategoryInput" }
            }
          }
        },
        responses: {
          201: {
            description: "Category created"
          }
        }
      }
    },
    "/api/categories/{id}": {
      put: {
        tags: ["Categories"],
        summary: "Update category",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CategoryInput" }
            }
          }
        },
        responses: {
          200: {
            description: "Category updated"
          }
        }
      },
      delete: {
        tags: ["Categories"],
        summary: "Delete category",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          200: {
            description: "Category deleted"
          }
        }
      }
    },
    "/api/debt-persons": {
      get: {
        tags: ["Debt Persons"],
        summary: "List debt persons",
        responses: {
          200: {
            description: "Debt person list"
          }
        }
      },
      post: {
        tags: ["Debt Persons"],
        summary: "Create debt person",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DebtPersonInput" }
            }
          }
        },
        responses: {
          201: {
            description: "Debt person created"
          }
        }
      }
    },
    "/api/debt-persons/{id}": {
      put: {
        tags: ["Debt Persons"],
        summary: "Update debt person",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DebtPersonInput" }
            }
          }
        },
        responses: {
          200: {
            description: "Debt person updated"
          }
        }
      },
      delete: {
        tags: ["Debt Persons"],
        summary: "Delete debt person",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          200: {
            description: "Debt person deleted"
          }
        }
      }
    },
    "/api/debts": {
      get: {
        tags: ["Debts"],
        summary: "List debts",
        parameters: [
          { in: "query", name: "role", schema: { type: "string", enum: ["debtor", "creditor"] } },
          { in: "query", name: "personId", schema: { type: "string" } },
          { in: "query", name: "fromDate", schema: { type: "string", format: "date" } },
          { in: "query", name: "toDate", schema: { type: "string", format: "date" } }
        ],
        responses: {
          200: {
            description: "Debt list"
          }
        }
      },
      post: {
        tags: ["Debts"],
        summary: "Create debt",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DebtInput" }
            }
          }
        },
        responses: {
          201: {
            description: "Debt created"
          }
        }
      }
    },
    "/api/debts/{id}": {
      put: {
        tags: ["Debts"],
        summary: "Update debt",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DebtInput" }
            }
          }
        },
        responses: {
          200: {
            description: "Debt updated"
          }
        }
      },
      delete: {
        tags: ["Debts"],
        summary: "Delete debt",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          200: {
            description: "Debt deleted"
          }
        }
      }
    },
    "/api/debts/report/summary": {
      get: {
        tags: ["Debts"],
        summary: "Debt summary report",
        responses: {
          200: {
            description: "Debt totals by person and role"
          }
        }
      }
    },
    "/api/transactions": {
      get: {
        tags: ["Transactions"],
        summary: "List transactions",
        parameters: [
          { in: "query", name: "year", schema: { type: "integer", example: 2026 } },
          { in: "query", name: "month", schema: { type: "integer", example: 4 } }
        ],
        responses: {
          200: {
            description: "Transaction list"
          }
        }
      },
      post: {
        tags: ["Transactions"],
        summary: "Create transaction",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TransactionInput" }
            }
          }
        },
        responses: {
          201: {
            description: "Transaction created"
          }
        }
      }
    },
    "/api/transactions/{id}": {
      put: {
        tags: ["Transactions"],
        summary: "Update transaction",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TransactionInput" }
            }
          }
        },
        responses: {
          200: {
            description: "Transaction updated"
          }
        }
      },
      delete: {
        tags: ["Transactions"],
        summary: "Delete transaction",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          200: {
            description: "Transaction deleted"
          }
        }
      }
    },
    "/api/dashboard": {
      get: {
        tags: ["Dashboard"],
        summary: "Monthly dashboard",
        parameters: [
          { in: "query", name: "year", schema: { type: "integer", example: 2026 } },
          { in: "query", name: "month", schema: { type: "integer", example: 4 } }
        ],
        responses: {
          200: {
            description: "Dashboard metrics"
          }
        }
      }
    }
  }
export function getOpenApiSpec(serverUrl = defaultServerUrl) {
  return {
    openapi: "3.0.3",
    info: {
      title: "Personal Finance API",
      version: "1.0.0",
      description:
        "Backend API for personal finance features: categories, debt people, debts, transactions, and dashboard."
    },
    servers: [
      {
        url: serverUrl
      }
    ],
    tags: [
      { name: "Health" },
      { name: "Categories" },
      { name: "Debt Persons" },
      { name: "Debts" },
      { name: "Transactions" },
      { name: "Dashboard" }
    ],
    components: {
      schemas: {
        CategoryInput: {
          type: "object",
          required: ["name", "type"],
          properties: {
            name: { type: "string", example: "Tien dien" },
            type: { type: "string", enum: ["income", "expense"], example: "expense" }
          }
        },
        DebtPersonInput: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", example: "Nguyen Van A" }
          }
        },
        DebtInput: {
          type: "object",
          required: ["personId", "role", "amount", "debtDate"],
          properties: {
            personId: { type: "string", example: "680000000000000000000001" },
            role: { type: "string", enum: ["debtor", "creditor"], example: "debtor" },
            amount: { type: "number", example: 1500000 },
            note: { type: "string", example: "Borrowed cash" },
            debtDate: { type: "string", format: "date", example: "2026-04-12" }
          }
        },
        TransactionInput: {
          type: "object",
          required: ["categoryId", "amount", "date"],
          properties: {
            categoryId: { type: "string", example: "680000000000000000000002" },
            amount: { type: "number", example: 250000 },
            note: { type: "string", example: "Lunch" },
            date: { type: "string", format: "date", example: "2026-04-12" }
          }
        },
        SuccessResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Success" }
          }
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validation failed" }
          }
        }
      }
    },
    paths: sharedPaths
  };
}

export const openApiSpec = getOpenApiSpec();
