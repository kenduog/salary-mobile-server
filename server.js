import dotenv from "dotenv";

dotenv.config();

import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";

const PORT = Number(process.env.PORT || 4000);

async function bootstrap() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
