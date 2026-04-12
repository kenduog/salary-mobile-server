import mongoose from "mongoose";
import { HttpError } from "./httpError.js";

export function serializeError(err) {
  if (typeof err?.statusCode === "number") {
    return {
      statusCode: err.statusCode,
      body: {
        success: false,
        message: err.message || "Request failed",
        ...(err.details ? { details: err.details } : {})
      }
    };
  }

  if (err instanceof HttpError) {
    return {
      statusCode: err.statusCode,
      body: {
        success: false,
        message: err.message,
        ...(err.details ? { details: err.details } : {})
      }
    };
  }

  if (err instanceof mongoose.Error.CastError) {
    return {
      statusCode: 400,
      body: {
        success: false,
        message: `Invalid ${err.path}`
      }
    };
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return {
      statusCode: 400,
      body: {
        success: false,
        message: err.message
      }
    };
  }

  if (err?.name === "MongooseServerSelectionError" || err?.name === "MongoServerSelectionError") {
    return {
      statusCode: 503,
      body: {
        success: false,
        message: "Database connection failed"
      }
    };
  }

  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "value";

    return {
      statusCode: 409,
      body: {
        success: false,
        message: `${duplicateField} already exists`
      }
    };
  }

  return {
    statusCode: 500,
    body: {
      success: false,
      message: err?.message || "Internal server error"
    }
  };
}
