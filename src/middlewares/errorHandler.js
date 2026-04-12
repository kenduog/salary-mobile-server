import { serializeError } from "../utils/serializeError.js";

export function errorHandler(err, _req, res, _next) {
  const response = serializeError(err);

  console.error(err);
  return res.status(response.statusCode).json(response.body);
}
