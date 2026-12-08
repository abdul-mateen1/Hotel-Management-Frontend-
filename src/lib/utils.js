export { cn } from "cn";

/**
 * Extracts a human-readable error message from ASP.NET Core ProblemDetails,
 * ValidationProblemDetails, or custom API error responses.
 */
export function extractApiError(err, fallback = "An unexpected error occurred.") {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;

  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (data.message) return data.message;

  if (data.errors && typeof data.errors === "object") {
    const messages = Object.values(data.errors).flat().filter(Boolean);
    if (messages.length > 0) return messages.join(" ");
  }

  return data.title || err?.message || fallback;
}
