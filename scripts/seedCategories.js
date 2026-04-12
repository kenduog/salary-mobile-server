import dotenv from "dotenv";
import mongoose from "mongoose";

import { Category } from "../src/models/Category.js";

dotenv.config();

const categories = [
  { name: "Tien an", type: "expense" },
  { name: "Tien xang xe", type: "expense" },
  { name: "Tien nha", type: "expense" },
  { name: "Luong vo", type: "income" },
  { name: "Khac (Cong tien)", type: "income" },
  { name: "Khac (Tra tien)", type: "expense" }
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  for (const item of categories) {
    await Category.updateOne({ name: item.name }, { $set: item }, { upsert: true });
  }

  console.log("Seed categories done");
  await mongoose.disconnect();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
