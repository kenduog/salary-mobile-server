const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.CLIENT_URL || "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With, x-appwrite-user-jwt",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Credentials": "true"
};

export function withCors(headers = {}) {
  return {
    ...corsHeaders,
    ...headers
  };
}

export function json(res, body, statusCode = 200, headers = {}) {
  return res.json(body, statusCode, withCors(headers));
}

export function text(res, body, statusCode = 200, headers = {}) {
  return res.text(body, statusCode, withCors(headers));
}

export function normalizePath(path) {
  if (!path) {
    return "/";
  }

  return path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
}

export function parseBody(req) {
  if (!req.bodyText) {
    return {};
  }

  const contentType = req.headers["content-type"] || "";

  if (contentType.includes("application/json")) {
    return req.bodyJson || {};
  }

  return {};
}

export function matchIdRoute(path, prefix) {
  if (!path.startsWith(`${prefix}/`)) {
    return null;
  }

  const id = path.slice(prefix.length + 1);
  return id || null;
}
