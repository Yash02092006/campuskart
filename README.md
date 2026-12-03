# CampusKart — Your Campus. Your Marketplace.

**CampusKart** is an AI-powered student marketplace that helps college students buy, sell, and exchange used products within their campus community.

- **Live Website (Netlify):** https://campuskart-students.netlify.app
- **GitHub Repository:** https://github.com/Yash02092006/campuskart
- **First Enabled Campus:** Lovely Professional University (LPU), Phagwara, Punjab, India *(multi-campus ready architecture)*

> **Transparency Note:** The static frontend (`index.html`, `style.css`, `script.js`, `js/*`), PostgreSQL SQL & RLS scripts (`supabase/stage1_schema.sql`, `supabase/stage2_security.sql`), and Edge Function source files (`generate-listing-ai`, `shopping-assistant`, `chat-assistant`, `_shared/ai-core.ts`) are included in this repository. Where Supabase CLI is not installed in the deployment workspace, Edge Function deployment to Supabase must be completed via CLI or Supabase Dashboard as documented in [Section 11](#11-edge-function-secrets--deployment-instructions). Additionally, the `backend/` folder contains an earlier **AWS SAM backend scaffold (experimental/disconnected)** that is preserved for reference and **not wired** to the live Supabase/Netlify frontend.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Our Solution](#3-our-solution)
4. [Main Features](#4-main-features)
5. [Gemini AI Features](#5-gemini-ai-features)
6. [Technology Stack](#6-technology-stack)
7. [System Architecture](#7-system-architecture)
8. [Project Folder Structure](#8-project-folder-structure)
9. [Local Installation Instructions](#9-local-installation-instructions)
10. [Supabase Configuration Instructions](#10-supabase-configuration-instructions)
11. [Edge Function Secrets & Deployment Instructions](#11-edge-function-secrets--deployment-instructions)
12. [Gemini API Setup](#12-gemini-api-setup)
13. [Netlify Deployment Instructions](#13-netlify-deployment-instructions)
14. [Security Considerations](#14-security-considerations)
15. [Current Limitations](#15-current-limitations)
16. [Future Improvements](#16-future-improvements)
17. [Team](#17-team)

---

## 1. Project Overview

CampusKart makes campus buying and selling structured, searchable, and safer than informal group chats. Public visitors can browse active campus listings immediately without signing in, compare options within budget using the CampusKart-only Shopping Assistant, and review listing details. Authenticated students can publish multi-image listings assisted by Google Gemini Vision, save wishlists, and coordinate on-campus pickups through real-time private chat with AI reply and safety assistance.

---

## 2. Problem Statement

Students frequently trade textbooks, scientific calculators, electronics, hostel essentials, furniture, and sports gear across semesters—typically in noisy messaging groups where:
- Items disappear quickly under unrelated messages, with no category, condition, campus, or availability tracking (`ACTIVE`, `RESERVED`, `SOLD`).
- Personal phone numbers get exposed publicly to strangers.
- First-time sellers struggle to write clear descriptions or judge fair second-hand student prices.
- Buyers have no structured way to spot the cheapest or best-value option inside their campus budget.

---

## 3. Our Solution

CampusKart solves these gaps with a lightweight web platform backed by Supabase and Google Gemini:
- **Public Marketplace Browsing:** Instant browsing, category/condition/pickup/price filtering, sorting, and keyword search without requiring login upfront.
- **Persistent Sessions & Google OAuth:** Supabase Auth with persistent browser sessions, duplicate-signup guidance, email confirmation, password recovery, and Google sign-in.
- **Gemini Vision Smart Listing Creator:** Analyzes up to 5 compressed product photos alongside optional seller hints to draft honest titles, descriptions, categories, conditions, INR price ranges, tags, and visible wear warnings—never publishing automatically.
- **CampusKart-Only Shopping Assistant:** Searches strictly inside CampusKart's live `ACTIVE` listings (zero external e-commerce APIs), highlighting the **Cheapest Match**, **Best Value**, matching items, and separate over-budget alternatives.
- **Conversation-Scoped Chat Assistance:** Helps buyers and sellers draft replies, negotiate respectfully, ask inspection questions, refine wording, summarize threads, and spot suspicious advance-fee/QR/OTP scams—never sending messages automatically.

---

## 4. Main Features

- **Public Marketplace & Search (`#page-home`, `#page-explore`):** Browse active listings publicly; filter by campus, category, condition, pickup location, and price range; sort by newest, price ascending/descending, or condition; use responsive live autocomplete search.
- **Multi-Image Listing Creation (`#page-sell`):** Upload 1–5 product images (`JPG`, `PNG`, `WEBP`, up to `5 MB` each), automatically resized/compressed client-side before Storage upload and AI analysis, with enforce-before-publish validation for required listing fields (`title`, `category`, `condition`, `price > 0`, `description`, `campus`, `pickup_location`).
- **Wishlist & Recently Viewed (`#page-wishlist`):** Account-persisted wishlists showing live listing availability overlays (`RESERVED`, `SOLD`, `REMOVED`), plus browser-local recently viewed items.
- **Private Real-Time Buyer–Seller Inbox (`#page-inbox`):** One thread per `(listing_id, buyer_id)` enforcing `buyer_id <> seller_id` at the database level, unread message indicators, and Supabase Realtime updates.
- **Consent-Based Optional Calling:** Phone numbers stay hidden inside `profiles` and are fetched only via `get_seller_contact` RPC when both users are active, `allow_calls` is enabled, and the listing is `ACTIVE`.
- **Listing Status Controls & Reporting:** Sellers manage listing status (`ACTIVE`, `RESERVED`, `SOLD`, `REMOVED`); signed-in members can flag suspicious listings to moderation (`reports`).
- **Dark & Light Themes + Responsive Design:** Persisted theme toggle across desktop and mobile viewports.

---

## 5. Gemini AI Features

All Gemini AI features execute strictly on the server inside **Supabase Edge Functions** using `GEMINI_API_KEY`:

| Feature | Edge Function | Key Capabilities & Guardrails |
| --- | --- | --- |
| **Multi-Image Product Recognition & Smart Listing Creator** | `generate-listing-ai` | Accepts 1–5 compressed photos + optional AI hints (`Additional Information for AI (Optional)`). Returns structured JSON (`title`, `category`, `brand`, `model`, `description`, `condition`, `originalPriceEstimate`, `suggestedPriceMin/Max`, `tags`, `visibleFeatures`, `visibleIssues`, `confidence`, `warnings`, `reasoning`, `sellerTips`). Falls back honestly to local estimates if signed out/unavailable; requires manual review and form validation before publishing. |
| **CampusKart-Only AI Shopping Assistant** | `shopping-assistant` | Parses category, keywords, and `₹` budget constraints. Grounds every result back to `ACTIVE` rows in Supabase `listings` (no Amazon/Flipkart/external sites). Computes **Cheapest Match** and **Best Value** (or flags when both are the same listing), separates over-budget alternatives, and states `"No matching products are currently available on CampusKart."` when nothing matches. Public visitors automatically get fast client-side database comparisons without login; authenticated users unlock Gemini reasoning. |
| **Conversation-Scoped Chat Assistance** | `chat-assistant` | Offers **Suggest Reply**, **Negotiation Help**, role-aware **Buyer Questions** / **Share Item Info**, **Improve Message**, and **Summarize Chat**. Uses caller RLS-scoped queries to read only that authorized `conversationId`, its latest 25 messages, and safe public listing fields. Scans for QR/OTP/UPI PIN/advance-payment/shipping scam signals, allows editing every suggestion before inserting into chat, prompts **Replace / Append / Cancel** before overwriting an unsent draft, and never sends messages automatically. |

---

## 6. Technology Stack

| Layer | Technology | Role |
| --- | --- | --- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript | Single-page UI, state management, responsive themes, local fallbacks |
| **Icons & SDK** | Lucide Icons, `@supabase/supabase-js` v2 | UI iconography and Supabase browser client |
| **Auth, DB, Storage, Realtime** | Supabase (PostgreSQL + RLS) | Email/Password + Google OAuth, 6 tables, `public_profiles` view, RPCs, `listing-images` Storage, chat Realtime |
| **Serverless AI Layer** | Supabase Edge Functions (Deno / TypeScript) | Authenticated server proxies (`generate-listing-ai`, `shopping-assistant`, `chat-assistant`, `_shared/ai-core.ts`) |
| **AI Model** | Google Gemini Interactions API | `gemini-3.5-flash-lite` (default, configurable via `GEMINI_MODEL`) |
| **Frontend Hosting** | Netlify | Static site continuous deployment (`https://campuskart-students.netlify.app`) |
| **Backend Scaffold *(Experimental)*** | AWS SAM (`backend/template.yaml`, Node.js 22 Lambdas, DynamoDB, S3, Cognito, Bedrock, Jest) | Preserved early backend prototype scaffold & unit tests — **not integrated** into the live frontend |

---

## 7. System Architecture

```mermaid
flowchart LR
  Browser["Student Browser (Netlify Static SPA)"] -->|"Public Browse, Auth, RLS CRUD, Storage & Realtime"| Supabase["Supabase Platform (Auth + Postgres RLS + Storage + Realtime)"]
  Browser -->|"Authenticated POST + Bearer JWT"| Functions["Supabase Edge Functions (Deno)"]
  Functions -->|"Verify JWT + RLS-Scoped DB Reads"| Supabase
  Functions -->|"Server-Side API Call + GEMINI_API_KEY"| Gemini["Google Gemini API (v1beta/interactions)"]
  Gemini -->|"Structured JSON"| Functions
  Functions -->|"Grounded, Sanitized JSON"| Browser

  subgraph Legacy_Scaffold["Preserved AWS SAM Scaffold (Experimental / Disconnected)"]
    direction TB
    SAM["backend/ (SAM + Node.js 22 Lambdas + Mock Jest Tests)"]
  end
```

---

## 8. Project Folder Structure

```text
CampusKart/
├── .gitignore                                # Ignores .env*, .aws-sam/, .supabase/, logs, keys, node_modules
├── README.md                                 # Project documentation
├── index.html                                # SPA pages (Home, Explore, Product Detail, Sell, Wishlist, Inbox, Profile)
├── style.css                                 # Light/dark theme and mobile-responsive styles
├── script.js                                 # Routing, filtering, multi-image compression, Vision UI, Shopping & Chat AI controllers
├── js/
│   ├── config.js                             # Public Supabase URL/publishable key, campus config, Edge Function names, GEMINI_ENABLED
│   ├── auth.js                               # Persistent Supabase session restore, email/password flows, Google OAuth, error mapping
│   ├── api.js                                # Supabase queries/RPCs, Storage uploads, Realtime chat, Edge Function invocations
│   └── ui.js                                 # Auth modal UI (Sign In, Sign Up, Google button, duplicate-signup notice, Recovery)
├── supabase/
│   ├── stage1_schema.sql                     # Tables, indexes, public_profiles view, triggers, RPCs, column-level INSERT grants
│   ├── stage2_security.sql                   # RLS policies, listing-images bucket & policies, Realtime publication
│   └── functions/
│       ├── _shared/
│       │   └── ai-core.ts                    # Shared CORS, JWT/active-profile guard, rate limiting, Gemini Interactions caller
│       ├── generate-listing-ai/
│       │   └── index.ts                      # Multimodal Gemini Vision listing analysis Edge Function
│       ├── shopping-assistant/
│       │   └── index.ts                      # CampusKart-only ACTIVE listings Shopping Assistant Edge Function
│       └── chat-assistant/
│           └── index.ts                      # Conversation-scoped Chat Assistant Edge Function
├── backend/                                  # Preserved AWS SAM scaffold (experimental / not wired to active frontend)
│   ├── package.json
│   ├── samconfig.toml
│   ├── template.yaml
│   ├── src/
│   │   ├── handlers/                         # ai.js, products.js, reports.js, uploads.js, users.js, wishlist.js
│   │   ├── layer/nodejs/package.json
│   │   ├── middleware/validation.js
│   │   ├── services/                         # bedrock.js, dynamodb.js, s3.js
│   │   └── utils/                            # errors.js, responses.js
│   └── tests/                                # Jest unit tests (products, reports, uploads, wishlist)
└── docs/
    ├── API_DOCUMENTATION.md                  # REST API docs for the preserved backend/ scaffold
    └── AWS_SETUP.md                          # AWS SAM setup guide for the preserved backend/ scaffold
```

---

## 9. Local Installation Instructions

No frontend build step is needed:

```bash
# 1. Clone the repository
git clone https://github.com/Yash02092006/campuskart.git
cd campuskart

# 2. Serve locally on port 8765 (Python 3 or any static server)
python -m http.server 8765 --bind 127.0.0.1
```

Open **http://127.0.0.1:8765/** in your browser.

---

## 10. Supabase Configuration Instructions

1. **Database Schema & Security:**
   - Open Supabase Dashboard → **SQL Editor** for project `osmnwkegxkauygjlnita` (or your own project).
   - Execute [supabase/stage1_schema.sql](supabase/stage1_schema.sql) first, then [supabase/stage2_security.sql](supabase/stage2_security.sql).
2. **Authentication Providers:**
   - Under **Authentication → Providers → Email**, keep **Confirm email** enabled.
   - Under **Authentication → Providers → Google**, enable Google OAuth with your Google Cloud OAuth Client ID & Secret.
   - Under **Authentication → URL Configuration**, set **Site URL** to `https://campuskart-students.netlify.app` and add `https://campuskart-students.netlify.app/**` (plus local dev URL if needed, e.g. `http://127.0.0.1:8765/**`) to **Redirect URLs**.
3. **Frontend Config ([js/config.js](js/config.js)):**
   - Keep `DEV_FIXTURES: false`, `GEMINI_ENABLED: true`, public `SUPABASE_URL`, public publishable key (`SUPABASE_ANON_KEY`), and `SUPABASE_STORAGE_BUCKET: "listing-images"`.

---

## 11. Edge Function Secrets & Deployment Instructions

Three Supabase Edge Functions power Gemini features:
1. `generate-listing-ai` (standalone; uses only `npm:@supabase/supabase-js@2`)
2. `shopping-assistant` (imports `../_shared/ai-core.ts`)
3. `chat-assistant` (imports `../_shared/ai-core.ts`)

### Option A — Deploy via Supabase CLI *(Recommended because it bundles `_shared/ai-core.ts` automatically)*

```bash
# Authenticate and link your Supabase project
supabase login
supabase link --project-ref osmnwkegxkauygjlnita

# Verify existing secrets (prints secret names/digests only, never values)
supabase secrets list

# Set GEMINI_API_KEY only if missing
supabase secrets set GEMINI_API_KEY="YOUR_GOOGLE_AI_STUDIO_KEY"

# Deploy all three functions (automatically bundles supabase/functions/_shared/ai-core.ts)
supabase functions deploy generate-listing-ai
supabase functions deploy shopping-assistant
supabase functions deploy chat-assistant
```

> **Publishable Key (`sb_publishable_...`) Gateway Note:** If a deployed function returns HTTP `401 Invalid JWT` at the Supabase gateway before reaching Deno handler code, redeploy with `--no-verify-jwt`. Every function still validates caller identity strictly inside `index.ts` via `supabase.auth.getUser()` and checks `profiles.account_status === "active"`.

### Option B — Deploy via Supabase Dashboard *(If CLI is unavailable)*
1. Go to **Supabase Dashboard → Project `osmnwkegxkauygjlnita` → Edge Functions → Secrets** and confirm `GEMINI_API_KEY` is configured (optional: `GEMINI_MODEL`).
2. Deploy `generate-listing-ai`: Create/open function `generate-listing-ai`, paste [supabase/functions/generate-listing-ai/index.ts](supabase/functions/generate-listing-ai/index.ts), and deploy.
3. Deploy `shopping-assistant` and `chat-assistant` with `_shared/ai-core.ts`:
   - In Dashboard multi-file deployments, preserve the relative import (`../_shared/ai-core.ts` inside `_shared/ai-core.ts` alongside each function directory) **or** place `ai-core.ts` inside each function folder (`./ai-core.ts`) and update the import line from `"../_shared/ai-core.ts"` to `"./ai-core.ts"` before clicking **Deploy** if the Dashboard editor restricts parent directory uploads.
   - If using `sb_publishable_...` keys and encountering gateway JWT rejection, disable **Enforce JWT Verification** in the function's Dashboard settings (`supabase.auth.getUser()` remains enforced in code).

---

## 12. Gemini API Setup

1. Create an API key in [Google AI Studio](https://aistudio.google.com/).
2. Store it strictly as a Supabase Edge Function secret named `GEMINI_API_KEY`.
3. Never place `GEMINI_API_KEY` in `js/config.js`, frontend JavaScript, HTML, or Git commits.
4. Default model is `gemini-3.5-flash-lite` (override server-side with `GEMINI_MODEL` if desired).

---

## 13. Netlify Deployment Instructions

1. Connect the GitHub repository `https://github.com/Yash02092006/campuskart` (`main` branch) to Netlify.
2. Build settings:
   - **Build command:** *(leave blank — static site)*
   - **Publish directory:** `.` (repository root)
3. Deploy and verify the live site at: **https://campuskart-students.netlify.app**.

---

## 14. Security Considerations

- **No Client-Side Secrets:** Zero Gemini API keys, `service_role` keys, or `.env` files exist in client assets or Git history.
- **No `service_role` in AI Functions:** All three Edge Functions create Supabase clients with `SUPABASE_ANON_KEY` + the caller's `Authorization: Bearer` header so PostgreSQL RLS protects every query.
- **Conversation & Listing Scoping:** `chat-assistant` verifies caller participation (`buyer_id` or `seller_id`) and reads only that conversation and safe listing columns. `shopping-assistant` restricts queries to `status = 'ACTIVE'` and maps Gemini responses strictly back to real DB IDs/prices.
- **Hardened Database Schema:** Column-level `INSERT` grants prevent client tampering with IDs, timestamps, or moderation fields; RLS isolates `wishlists`, `reports`, `conversations`, and `messages`.
- **Rate Limits & Input Bounds:** Sliding-window per-user rate limits, JSON byte ceilings, MIME/size checks on uploaded images, and sanitized error responses without exposing stack traces.
- **Human-in-the-Loop AI:** Sellers always review/edit AI listing drafts before publishing; chat users always review/edit suggestions and confirm before replacing an existing unsent draft.

---

## 15. Current Limitations

- **Supabase CLI Unavailable Locally:** In the deployment workspace where Phases 5–6 were finalized, `supabase` and `deno` CLIs were not installed, so deploying `shopping-assistant`, `chat-assistant`, and updated `generate-listing-ai` to Supabase requires manual CLI execution on a local machine with Supabase CLI or deployment via Supabase Dashboard.
- **Live Authenticated Gemini Calls Pending Deployment:** Until the updated Edge Functions are deployed and verified with `GEMINI_API_KEY` on Supabase, signed-in Gemini requests automatically fall back to local database comparison / rule-based helpers in the browser.
- **Single Enabled Campus:** Currently scoped to `lpu` in `CAMPUSES` ([js/config.js](js/config.js)) and PostgreSQL campus checks.
- **No Dedicated In-App Admin Panel:** Account moderation (`role = 'admin'`) and `reports` review are performed via Supabase SQL Editor.
- **In-Memory Rate Limiter:** Rate-limit windows in Edge Functions run per Deno isolate.
- **Experimental AWS Scaffold:** Files under `backend/` are disconnected prototype artifacts preserved for reference and local Jest unit tests (`backend/tests/`).

---

## 16. Future Improvements

- Deploy all Edge Functions cleanly with persistent rate limiting (e.g., PostgreSQL RPC or Redis).
- Add dedicated admin moderation dashboard UI for reviewing `reports` and user statuses.
- Expand `CAMPUSES` alongside campus-verified student email badges.
- Support editing existing active listings and push/email notifications for unread inbox messages.

---

## 17. Team

| Team Member | Role | Contributions |
| --- | --- | --- |
| **[Team Member 1]** | Frontend & UI/UX | Responsive layout, Dark/Light themes, Marketplace search/filters, Multi-image Sell UI, Shopping & Chat AI panels |
| **[Team Member 2]** | Auth & Database Security | Persistent sessions, Google OAuth, 6-table PostgreSQL schema, RLS policies, Column grants, Storage & Realtime |
| **[Team Member 3]** | Gemini AI & Edge Functions | `generate-listing-ai` Vision integration, `shopping-assistant`, `chat-assistant`, `_shared/ai-core.ts`, fallback logic |
| **[Team Member 4]** | Architecture, Docs & QA | Early `backend/` AWS SAM exploration, testing, Netlify hosting, GitHub & hackathon documentation |

*(Replace placeholders with actual team member names before final submission.)*
