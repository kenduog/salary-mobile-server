import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

import { getOpenApiSpec, resolveServerUrl } from "./config/swagger.js";
import categoryRoutes from "./routes/category.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import debtPersonRoutes from "./routes/debtPerson.routes.js";
import debtRoutes from "./routes/debt.routes.js";
import fundRoutes from "./routes/fund.routes.js";
import settingRoutes from "./routes/setting.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.set("trust proxy", true);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Personal Finance API is running",
    docs: "/api/docs",
    health: "/api/health"
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Server is running" });
});

app.get("/api/docs.json", (_req, res) => {
  const serverUrl = resolveServerUrl({
    headers: _req.headers,
    host: _req.get("host"),
    protocol: _req.protocol
  });
  res.json(getOpenApiSpec(serverUrl));
});

app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(null, {
    swaggerOptions: {
      url: "/api/docs.json"
    }
  })
);

app.use("/api/categories", categoryRoutes);
app.use("/api/debt-persons", debtPersonRoutes);
app.use("/api/debts", debtRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/funds", fundRoutes);
app.use("/api/settings", settingRoutes);

app.use(errorHandler);

export default app;
