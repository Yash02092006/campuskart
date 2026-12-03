/**
 * CampusKart — Bedrock AI Service  (src/services/bedrock.js)
 * ============================================================
 * Optional Amazon Bedrock integration for AI-powered product
 * descriptions and resale price suggestions.
 *
 * This module is DISABLED by default.  Set the environment
 * variable BEDROCK_ENABLED=true in template.yaml to activate.
 *
 * When disabled (or when Bedrock returns an error), the
 * handler falls back to transparent rule-based logic so the
 * frontend always gets a usable response.
 */

const { BedrockRuntimeClient, InvokeModelCommand } = require("@aws-sdk/client-bedrock-runtime");

const isEnabled = () => process.env.BEDROCK_ENABLED === "true";

const bedrockClient = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "ap-south-1",
});

const MODEL_ID = process.env.BEDROCK_MODEL_ID || "amazon.titan-text-express-v1";

/**
 * Call a Bedrock text model with a prompt.
 * @param {string} prompt
 * @returns {string} Generated text
 */
async function invokeModel(prompt) {
  const body = JSON.stringify({
    inputText: prompt,
    textGenerationConfig: {
      maxTokenCount:   300,
      temperature:     0.5,
      topP:            0.9,
      stopSequences:   [],
    },
  });

  const command = new InvokeModelCommand({
    modelId:     MODEL_ID,
    body,
    contentType: "application/json",
    accept:      "application/json",
  });

  const response  = await bedrockClient.send(command);
  const decoded   = JSON.parse(Buffer.from(response.body).toString());
  return decoded.results?.[0]?.outputText?.trim() || "";
}

/* ─────────────────────────────────────────────────────
   RULE-BASED FALLBACK
   Always available — used when Bedrock is disabled or fails.
───────────────────────────────────────────────────── */

const CONDITION_MULTIPLIERS = {
  "New":       0.90,
  "Like New":  0.70,
  "Good":      0.50,
  "Used":      0.35,
};

const CONDITION_DESCRIPTIONS = {
  "New":       "Brand new and unused. Original packaging may or may not be present.",
  "Like New":  "Excellent condition with minimal use. No visible scratches or damage.",
  "Good":      "Well-maintained with normal signs of use. All features work as expected.",
  "Used":      "Shows visible signs of use but remains fully functional.",
};

function ruleSuggestPrice({ originalPrice, condition }) {
  const multiplier      = CONDITION_MULTIPLIERS[condition] || 0.5;
  const suggestedPrice  = Math.round((originalPrice * multiplier) / 10) * 10;
  const discountPercent = Math.round(((originalPrice - suggestedPrice) / originalPrice) * 100);
  return {
    suggestedPrice,
    discountPercent,
    note: "Estimated based on condition. Actual market value may vary.",
    source: "rule-based",
  };
}

function ruleGenerateDescription({ title, condition }) {
  const condText = CONDITION_DESCRIPTIONS[condition] || CONDITION_DESCRIPTIONS["Used"];
  return {
    description: `${title} available for sale. ${condText} A good deal for LPU students. Condition: ${condition}.`,
    source: "rule-based",
  };
}

/* ─────────────────────────────────────────────────────
   PUBLIC FUNCTIONS
───────────────────────────────────────────────────── */

/**
 * Generate a product description.
 * Uses Bedrock if enabled, falls back to rule-based otherwise.
 */
async function generateDescription({ title, category, condition }) {
  if (!isEnabled()) return ruleGenerateDescription({ title, condition });

  try {
    const prompt = [
      `You are helping an LPU student sell a used item on a campus marketplace.`,
      `Write a short, honest product description (2–3 sentences max) for:`,
      `Item: ${title}`,
      `Category: ${category}`,
      `Condition: ${condition}`,
      ``,
      `Rules:`,
      `- Do NOT invent features or specifications.`,
      `- Do NOT claim the item is in better condition than specified.`,
      `- Keep it friendly and practical for a student buyer.`,
      `- Do not start with "Here is" or "Sure".`,
    ].join("\n");

    const text = await invokeModel(prompt);
    return { description: text, source: "bedrock" };
  } catch (err) {
    console.error("[Bedrock] generateDescription failed:", err.message);
    return ruleGenerateDescription({ title, condition });
  }
}

/**
 * Suggest a resale price.
 * Uses Bedrock if enabled, falls back to rule-based otherwise.
 */
async function suggestPrice({ title, category, condition, originalPrice }) {
  if (!isEnabled()) return ruleSuggestPrice({ originalPrice, condition });

  try {
    const prompt = [
      `You are helping an LPU student price a used item for a campus marketplace.`,
      `Suggest a fair resale price in Indian Rupees (₹) for:`,
      `Item: ${title}`,
      `Category: ${category}`,
      `Condition: ${condition}`,
      `Original price: ₹${originalPrice}`,
      ``,
      `Respond ONLY with a JSON object like:`,
      `{ "suggestedPrice": 650, "discountPercent": 46, "note": "one sentence reason" }`,
      `Do not include any other text.`,
    ].join("\n");

    const text = await invokeModel(prompt);

    // Try to parse the JSON from the model's response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        suggestedPrice:  Number(parsed.suggestedPrice) || ruleSuggestPrice({ originalPrice, condition }).suggestedPrice,
        discountPercent: Number(parsed.discountPercent) || null,
        note:            parsed.note || "AI estimate — actual value may vary.",
        source:          "bedrock",
      };
    }
    throw new Error("Could not parse Bedrock response");
  } catch (err) {
    console.error("[Bedrock] suggestPrice failed:", err.message);
    return ruleSuggestPrice({ originalPrice, condition });
  }
}

module.exports = { generateDescription, suggestPrice, ruleSuggestPrice, ruleGenerateDescription };
