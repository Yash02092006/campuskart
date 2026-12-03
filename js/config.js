/**
 * CampusKart — Frontend Configuration  (js/config.js)
 * =====================================================
 * Replace the placeholder values below with real values
 * from your AWS deployment.  See docs/AWS_SETUP.md for
 * step-by-step instructions.
 *
 * NEVER commit real credentials here.
 * Cognito client IDs are public (they are not secrets),
 * but the User Pool is protected by Cognito itself.
 */

const CONFIG = {
  // ─── Set to true while you have NOT yet deployed the backend ───
  // When true the app falls back to the original localStorage demo.
  DEMO_MODE: true,

  // ─── API Gateway ───────────────────────────────────────────────
  // Replace with the "API Endpoint" shown after `sam deploy`
  // Example: "https://abc123.execute-api.ap-south-1.amazonaws.com/prod"
  API_BASE_URL: "https://YOUR_API_ID.execute-api.ap-south-1.amazonaws.com/prod",

  // ─── Cognito ───────────────────────────────────────────────────
  // Find these in AWS Console → Cognito → Your User Pool
  COGNITO_USER_POOL_ID: "ap-south-1_XXXXXXXXX",
  COGNITO_CLIENT_ID:    "XXXXXXXXXXXXXXXXXXXXXXXXXX",
  COGNITO_REGION:       "ap-south-1",

  // ─── AWS Region (must match your SAM deployment region) ────────
  AWS_REGION: "ap-south-1",

  // ─── Application constants ─────────────────────────────────────
  APP_NAME:    "CampusKart",
  UNIVERSITY:  "Lovely Professional University (LPU)",
  MAX_IMAGE_MB: 5,

  // ─── Feature flags ─────────────────────────────────────────────
  // Set to true only after you have deployed the Bedrock Lambda
  BEDROCK_ENABLED: false,
};

// Make config available globally (this file is loaded before script.js)
window.APP_CONFIG = CONFIG;
