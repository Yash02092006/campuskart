/**
 * CampusKart — AI Assistant Handler  (src/handlers/ai.js)
 * =========================================================
 * POST /ai/generate-description
 * POST /ai/suggest-price
 *
 * Uses Amazon Bedrock when BEDROCK_ENABLED=true,
 * falls back to transparent rule-based logic otherwise.
 * Requires authentication.
 */

const R                = require("../utils/responses");
const { handleError, ForbiddenError } = require("../utils/errors");
const V                = require("../middleware/validation");
const Bedrock          = require("../services/bedrock");

function getUserId(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.sub || null;
}

async function aiHandler(event) {
  try {
    const userId = getUserId(event);
    if (!userId) throw new ForbiddenError("Authentication required.");

    const path = event.rawPath || event.path || "";

    if (path.endsWith("/generate-description")) {
      const data   = V.validateAiRequest(event.body);
      const result = await Bedrock.generateDescription(data);
      return R.ok({
        description: result.description,
        source:      result.source,
        disclaimer:  "This description is AI-generated. Please review and edit before publishing.",
      });
    }

    if (path.endsWith("/suggest-price")) {
      const data   = V.validateAiRequest(event.body);
      const result = await Bedrock.suggestPrice(data);
      return R.ok({
        suggestedPrice:  result.suggestedPrice,
        discountPercent: result.discountPercent,
        note:            result.note,
        source:          result.source,
        disclaimer:      "This is an estimate only. Actual resale value depends on demand and negotiation.",
      });
    }

    return R.notFound("Unknown AI route.");
  } catch (err) {
    return handleError(err, R);
  }
}

module.exports = { aiHandler };
