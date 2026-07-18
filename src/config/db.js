import mongoose from "mongoose";
import { HttpError } from "../utils/httpError.js";

let connectionPromise = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  const serverSelectionTimeoutMS = Number(
    process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS || 10000
  );
  const connectTimeoutMS = Number(process.env.MONGODB_CONNECT_TIMEOUT_MS || 10000);
  const maxPoolSize = Number(process.env.MONGODB_MAX_POOL_SIZE || 10);
  const minPoolSize = Number(process.env.MONGODB_MIN_POOL_SIZE || 1);

  if (!uri) {
    throw new HttpError(500, "MONGODB_URI is missing");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS,
      connectTimeoutMS,
      maxPoolSize,
      minPoolSize
    })
    .then((connection) => {
      console.log("MongoDB Atlas connected");
      return connection;
    })
    .catch((error) => {
      connectionPromise = null;

      if (
        error?.name === "MongooseServerSelectionError" ||
        error?.name === "MongoServerSelectionError"
      ) {
        throw new HttpError(503, "Database connection failed", {
          reason: "MongoDB server selection timed out",
          hint: "Check MongoDB Atlas network access for the Appwrite runtime"
        });
      }

      throw error;
    });

  return connectionPromise;
}
