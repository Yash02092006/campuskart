/**
 * CampusKart — Frontend Configuration (js/config.js)
 * ====================================================
 * Only PUBLIC values belong here (Supabase Project URL and anon key).
 * NEVER place service_role keys, database passwords, or Gemini API
 * keys in frontend files.
 */

const CONFIG = {
  // Supabase Public Client Settings (Project Settings -> API)
  SUPABASE_URL: "https://osmnwkegxkauygjlnita.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_NyAwLYZkB2GP9ud__uz6bA_0b8UlEi9",
  SUPABASE_STORAGE_BUCKET: "listing-images",

  // Internal development-only fallback for testing frontend search & UI
  // when Supabase credentials are not yet configured. Automatically ignored
  // whenever real Supabase credentials are set above.
  DEV_FIXTURES: false,

  // Multi-Campus Registry (more campuses can be added alongside DB migration)
  CAMPUSES: [
    {
      id:       "lpu",
      name:     "Lovely Professional University",
      location: "Phagwara, Punjab, India",
      label:    "Lovely Professional University, Phagwara, Punjab, India",
    },
  ],
  DEFAULT_CAMPUS_ID: "lpu",

  // Application Constants
  APP_NAME:                  "CampusKart",
  MAX_IMAGE_MB:              5,
  MAX_AI_IMAGES:             5,
  AI_IMAGE_MAX_DIM:          1280,
  AI_SINGLE_IMAGE_MAX_BYTES: 1000000, // Compress each AI photo below 1 MB binary before Base64
  AI_REQUEST_TARGET_BYTES:   4200000, // Target serialized JSON size for 1-5 images
  AI_REQUEST_MAX_BYTES:      5500000, // Hard client JSON ceiling aligned below Edge Function 6 MB limit

  // Gemini Edge Function integration (key lives only in Supabase server secrets)
  GEMINI_ENABLED:       true,
  GEMINI_FUNCTION_NAME: "generate-listing-ai",
  SHOPPING_FUNCTION_NAME: "shopping-assistant",
  CHAT_FUNCTION_NAME:     "chat-assistant",
};

let _supabaseClient = null;

function isSupabaseConfigured() {
  const url = (CONFIG.SUPABASE_URL || "").trim();
  const key = (CONFIG.SUPABASE_ANON_KEY || "").trim();
  return (
    url.startsWith("https://") &&
    !url.includes("YOUR_PROJECT_REF") &&
    key.length > 20 &&
    !key.includes("YOUR_SUPABASE_ANON_KEY") &&
    typeof window.supabase !== "undefined" &&
    typeof window.supabase.createClient === "function"
  );
}

function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!_supabaseClient) {
    _supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
      auth: {
        persistSession:     true,
        autoRefreshToken:   true,
        detectSessionInUrl: true,
        storage:            typeof window !== "undefined" ? window.localStorage : undefined,
      },
    });
  }
  return _supabaseClient;
}

function getCampusById(campusId) {
  return CONFIG.CAMPUSES.find((c) => c.id === campusId) || CONFIG.CAMPUSES[0];
}

function getCampusName(campusId) {
  const c = getCampusById(campusId);
  return c ? c.name : "Campus";
}

function getCampusLocation(campusId) {
  const c = getCampusById(campusId);
  return c ? c.location : "";
}

function getCampusFullLabel(campusId) {
  const c = getCampusById(campusId);
  return c ? c.label : "Campus";
}

window.APP_CONFIG = CONFIG;
window.CK_SUPABASE = {
  isConfigured: isSupabaseConfigured,
  getClient:    getSupabaseClient,
};
window.CK_CAMPUS = {
  list:         () => CONFIG.CAMPUSES,
  defaultId:    () => CONFIG.DEFAULT_CAMPUS_ID,
  getById:      getCampusById,
  getName:      getCampusName,
  getLocation:  getCampusLocation,
  getFullLabel: getCampusFullLabel,
};
