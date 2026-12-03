# CampusKart — Your Campus. Your Marketplace.

CampusKart is a multi-campus student marketplace built with **HTML, CSS, Vanilla JavaScript**, **Supabase** (Auth, PostgreSQL with Row Level Security, Storage, Realtime, and Edge Functions), and the **Google Gemini API**. Its first enabled campus community is **Lovely Professional University (LPU), Phagwara, Punjab, India**, with a clean multi-campus structure designed to onboard additional campuses later.

> **Project Status Transparency:** The frontend, Supabase SQL schema/security scripts, and the `generate-listing-ai` Supabase Edge Function source code are implemented in this repository. At submission time, the `generate-listing-ai` Edge Function has **not yet been deployed** to Supabase and live authenticated end-to-end flows require configuring your Supabase secrets and deploying the function (see [Edge Function Deployment](#d-edge-function-deployment-gemini-ai)). An earlier **AWS SAM backend scaffold** in `backend/` is intentionally preserved for reference and unit tests, and is **not connected** to the current Supabase frontend.

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [Our Solution](#2-our-solution)
3. [Key Features](#3-key-features)
4. [AI-Powered Smart Listing Helper](#4-ai-powered-smart-listing-helper)
5. [Technology Stack](#5-technology-stack)
6. [Architecture & Request Flow](#6-architecture--request-flow)
7. [Project Folder Structure](#7-project-folder-structure)
8. [Database & Security Architecture](#8-database--security-architecture)
9. [Installation & Local Development](#9-installation--local-development)
10. [Supabase & Gemini Setup Instructions](#10-supabase--gemini-setup-instructions)
11. [Testing Instructions](#11-testing-instructions)
12. [Current Limitations](#12-current-limitations)
13. [Future Improvements](#13-future-improvements)
14. [Team Contributions](#14-team-contributions)
15. [Hackathon Acknowledgement](#15-hackathon-acknowledgement)

---

## 1. Problem Statement

University students routinely buy and sell textbooks, calculators, electronics, hostel essentials, and sports gear within their campus. Today, this mostly happens through unstructured WhatsApp/Telegram groups where:
- Listings get buried in chat spam and have no category, condition, or status filters (`ACTIVE`, `RESERVED`, `SOLD`).
- Students often have to expose personal phone numbers publicly in group chats.
- First-time sellers struggle to write clear descriptions or pick reasonable student resale prices.

---

## 2. Our Solution

CampusKart provides a focused, searchable campus marketplace where:
- Visitors can browse **active listings** by campus, category, condition, pickup spot, or keyword.
- Buyers and sellers communicate through a **built-in private real-time chat** without exposing personal emails or phone numbers by default.
- Sellers can optionally enable **consent-based phone calling** per profile on `ACTIVE` listings (automatically disabled when a listing is `RESERVED`, `SOLD`, or `REMOVED`).
- Sellers get an **AI-powered Smart Listing Helper** (backed by Google Gemini via a Supabase Edge Function) to draft honest descriptions, estimated INR price ranges, reasoning, and selling tips—with full manual review before publishing.

---

## 3. Key Features

### Implemented Frontend & Marketplace Flows
- **Multi-Campus Ready UI**: Campus selector configured via [js/config.js](js/config.js), currently enabled for **Lovely Professional University (LPU)**.
- **Public Marketplace Browsing**: Category showcase, filters (category, condition, pickup location, price range), sorting, and responsive desktop/mobile live search with autocomplete and highlight matching.
- **Email-Confirmed Authentication**: Sign-up, sign-in, password strength indicator, resend confirmation email, and password recovery powered by Supabase Auth ([js/auth.js](js/auth.js), [js/ui.js](js/ui.js)). Any valid email address is accepted (no student ID verification is claimed).
- **Listing Management & Image Upload**: Sellers can publish items with one cover image (`JPG`, `PNG`, `WEBP`, up to `5 MB`) uploaded to Supabase Storage bucket `listing-images`, and transition status across `ACTIVE`, `RESERVED`, `SOLD`, and `REMOVED`.
- **Wishlist & Recently Viewed**: Persistent database-backed wishlists showing clear status badges (`RESERVED`, `SOLD`, `REMOVED`) alongside local recently viewed history (last 10 items).
- **Real-Time Buyer–Seller Inbox**: One private conversation thread per `(listing_id, buyer_id)` pair with unread counters (`buyer_last_read_at`, `seller_last_read_at`) and Postgres Changes realtime subscriptions.
- **Consent-Based Optional Calling**: Seller phone numbers stay private in `profiles` and are only returned via the `get_seller_contact` PostgreSQL RPC when both caller and seller are active, the seller opted into `allow_calls`, and the listing is `ACTIVE`.
- **Moderation Reporting**: Signed-in users can report suspicious listings (`misleading`, `suspicious`, `price`, `inappropriate`, `other`) into admin-protected `reports`.
- **Light & Dark Theme**: Instant persisted theme switching (`localStorage`) without flash of unstyled content.

---

## 4. AI-Powered Smart Listing Helper

Located on the **Sell Item** page (`#page-sell`), the Smart Listing Helper assists sellers before they publish:

- **Seller Inputs**:
  - Product Title (`2–80` chars, required)
  - Category (one of the 8 marketplace categories, required)
  - Condition (`New`, `Like New`, `Good`, `Used`, required)
  - Optional Target Asking Price (`₹`) & Original Purchase Price (`₹`)
  - Optional Extra Details (age, defects, included accessories, edition; up to `300` chars)
- **Structured AI Output**:
  - Ready-to-edit **Description** (capped to fit the `500`-char listing limit)
  - **Estimated Price Range** in INR (`suggestedPriceMin` – `suggestedPriceMax`) + editable asking price box
  - Concise **Reasoning** based strictly on seller inputs
  - Category-aware **Selling Tips**
- **Safety & Anti-Hallucination Guardrails**:
  - Gemini system instructions forbid inventing hardware specs, editions, warranties, accessories, or claiming any suggested figure is a verified market price.
  - Every result displays an estimate disclaimer and requires manual review—CampusKart **never** saves or publishes a listing automatically.
  - Loading state locks `#ai-generate-btn` (`_aiRequestInFlight`) to prevent accidental double submissions.
  - **Automatic Fallback**: If the user is signed out, quota/rate-limited, offline, or the Edge Function is unavailable/not yet deployed, the UI clearly states the reason and computes a local rule-based estimate instead of faking an AI response.

---

## 5. Technology Stack

| Layer | Technology | Role in CampusKart |
| --- | --- | --- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript | Single-page responsive UI, dark/light themes, client state, fallback helper |
| **Icons & SDK** | Lucide Icons CDN, `@supabase/supabase-js` v2 CDN | UI icons and browser Supabase client |
| **Auth, DB, Storage, Realtime** | Supabase (PostgreSQL + RLS) | User accounts, 6 relational tables, privacy view, image storage, chat realtime |
| **Serverless AI Proxy** | Supabase Edge Functions (Deno / TypeScript) | Authenticated proxy (`generate-listing-ai`) enforcing validation & rate limits |
| **AI Model** | Google Gemini Interactions API (`gemini-3.5-flash-lite` default, configurable via `GEMINI_MODEL`) | Structured JSON description, INR range, reasoning, and tips |
| **Preserved Prototype Scaffold** | AWS SAM (`template.yaml`), Node.js 22 Lambdas, DynamoDB, Cognito, S3, Bedrock (`backend/`) | Preserved early AWS architecture scaffold & Jest mock test suite (**not connected** to the active frontend) |

---

## 6. Architecture & Request Flow

```mermaid
flowchart LR
  User["Student Browser (Vanilla HTML/CSS/JS)"] -->|"Public Reads & Auth"| SupaAuth["Supabase Auth + PostgreSQL (RLS) + Storage + Realtime"]
  User -->|"1. Authenticated POST + User JWT"| EdgeFn["Supabase Edge Function (generate-listing-ai)"]
  EdgeFn -->|"2. Verify JWT via auth.getUser()"| SupaAuth
  EdgeFn -->|"3. Server-Side API Call + GEMINI_API_KEY"| Gemini["Google Gemini Interactions API (gemini-3.5-flash-lite)"]
  Gemini -->|"4. Structured JSON"| EdgeFn
  EdgeFn -->|"5. Validated JSON + Estimate Disclaimer"| User

  subgraph AWS_Scaffold["Preserved AWS SAM Scaffold (Not Connected to Frontend)"]
    direction TB
    APIGW["AWS API Gateway + Lambda (backend/src)"] --> AWSData["Cognito / DynamoDB / S3 / Bedrock"]
  end
```

### Frontend → Supabase → Gemini Request Flow
1. On `#page-sell`, clicking **Generate Suggestion** validates required inputs client-side (`title`, `category`, `condition`) and calls `API.generateListingAi()` in [js/api.js](js/api.js).
2. `generateListingAi()` checks `window.APP_CONFIG.GEMINI_ENABLED` and confirms an active Supabase Auth session token exists (`client.auth.getSession()`). If the user is signed out or the backend function is unreachable, the frontend switches honestly to the local rule-based fallback (`_buildRuleBasedListingSuggestion()`).
3. When signed in, the Supabase JS SDK sends a `POST` request to the `generate-listing-ai` Edge Function attaching the caller's JWT (`Authorization: Bearer <token>`) and public `apikey`.
4. Inside [supabase/functions/generate-listing-ai/index.ts](supabase/functions/generate-listing-ai/index.ts):
   - Caller identity is verified via `supabase.auth.getUser()` and `profiles.account_status === "active"`.
   - Per-user sliding-window rate limits (`8` requests/minute, `40` requests/hour per isolate) are checked.
   - Request size (`<= 8 KB`) and field lengths/enums are validated and sanitized.
   - The function reads `GEMINI_API_KEY` from `Deno.env.get("GEMINI_API_KEY")` and `GEMINI_MODEL` (default `gemini-3.5-flash-lite`), then calls `POST https://generativelanguage.googleapis.com/v1beta/interactions` (`Api-Revision: 2026-05-20`, `store: false`) with a JSON schema `response_format` and an `18s` timeout.
5. The Edge Function clamps/normalizes the returned JSON (`description`, `suggestedPriceMin`, `suggestedPriceMax`, `reasoning`, `tips`), adds a mandatory estimate disclaimer, and returns HTTP `200` (or sanitized `400`/`401`/`403`/`429`/`502`/`503` errors without leaking upstream details).

### How `GEMINI_API_KEY` Remains Strictly Server-Side
- Frontend files ([index.html](index.html), [js/config.js](js/config.js), [js/api.js](js/api.js), [script.js](script.js)) contain **zero** Gemini API keys and **zero** Supabase `service_role` keys.
- `GEMINI_API_KEY` is stored solely as a Supabase Edge Function secret (`supabase secrets set GEMINI_API_KEY=...`) and read only inside Deno (`Deno.env.get("GEMINI_API_KEY")`).
- Even server error logs only print numeric HTTP status codes or `"timeout"`, never headers or secret values.

### About the Preserved AWS SAM Backend (`backend/`)
- The `backend/` directory contains an earlier AWS SAM (`template.yaml`, `samconfig.toml`) serverless architecture targeting **Amazon Cognito, API Gateway HTTP API, AWS Lambda (Node.js 22), DynamoDB, S3 presigned uploads, Amazon Bedrock**, and mocked **Jest** unit tests (`backend/tests/`), along with reference guides in `docs/`.
- CampusKart pivoted its active prototype backend to **Supabase + Gemini** to ship real-time chat, Row Level Security, storage, and structured AI assistance rapidly.
- The `backend/` folder is preserved untouched for hackathon reference and evaluation, and is **not called** by the current frontend.

---

## 7. Project Folder Structure

```text
CampusKart/
├── .gitignore                                # Excludes .env, AWS .aws-sam/, Supabase .supabase/, keys, node_modules
├── index.html                                # Main single-page application UI & modals
├── style.css                                 # Responsive light & dark theme styles
├── script.js                                 # App controller, routing, search, chat UI, AI helper & fallback
├── README.md                                 # Project documentation (this file)
├── js/
│   ├── config.js                             # Public Supabase URL/publishable key, campus list, GEMINI_ENABLED flag
│   ├── auth.js                               # Supabase Auth (signup, email confirmation, login, recovery)
│   ├── api.js                                # Supabase DB, Storage, RPC, Realtime & Edge Function calls
│   └── ui.js                                 # Auth modal forms, inline validation, navbar auth state
├── supabase/
│   ├── stage1_schema.sql                     # 6 tables, indexes, public_profiles view, triggers, RPCs, grants
│   ├── stage2_security.sql                   # RLS policies, storage bucket & policies, Realtime publication
│   └── functions/
│       └── generate-listing-ai/
│           └── index.ts                      # Authenticated Gemini Interactions API Edge Function
├── backend/                                  # Preserved AWS SAM backend scaffold (disconnected from active UI)
│   ├── package.json
│   ├── samconfig.toml
│   ├── template.yaml                         # AWS SAM template (Cognito, HTTP API, Lambda, DynamoDB, S3, Bedrock)
│   ├── src/                                  # Lambda handlers, Bedrock/DynamoDB/S3 services, middleware, utils
│   └── tests/                                # Jest unit tests using aws-sdk-client-mock
└── docs/
    ├── API_DOCUMENTATION.md                  # REST API documentation for the preserved AWS SAM scaffold
    └── AWS_SETUP.md                          # AWS CLI & SAM setup walkthrough for the preserved backend
```

---

## 8. Database & Security Architecture

### PostgreSQL Tables & Views ([supabase/stage1_schema.sql](supabase/stage1_schema.sql))
| Object | Purpose |
| --- | --- |
| `public.profiles` | User metadata (`id`, `full_name`, `campus`, `role`, `account_status`, `allow_calls`, `contact_phone`). Protected against role/status tampering via triggers and column protections. |
| `public.public_profiles` | Safe read-only view exposing only non-sensitive profile columns (`id`, `full_name`, `campus`, `created_at`) for public display. |
| `public.listings` | Marketplace items with status (`ACTIVE`, `RESERVED`, `SOLD`, `REMOVED`), campus, category, condition, pickup location, price validation, and `image_paths`. Protected via `protect_listing_fields()` and column-level `INSERT` grants. |
| `public.wishlists` | Private saved bookmarks with composite primary key `(user_id, listing_id)`. |
| `public.reports` | Admin-only readable listing abuse reports (`PENDING`, `REVIEWED`, `RESOLVED`, `REJECTED`) retaining history on delete. |
| `public.conversations` | Unique private `(listing_id, buyer_id)` threads preventing self-chat (`buyer_id <> seller_id`) with trigger-derived `seller_id` and per-participant read timestamps. |
| `public.messages` | Immutable chat messages (`1–1000` chars) triggering `last_message_at` sync on parent conversations. |

### Public vs Private Credentials Note
- Look at [js/config.js](js/config.js): `SUPABASE_URL` and `SUPABASE_ANON_KEY` (`sb_publishable_...`) are **intentionally public client configuration** shipped in browser code so the Supabase JS SDK can talk to your project. Security does **not** rely on hiding the publishable key—it is enforced in PostgreSQL by Row Level Security ([supabase/stage2_security.sql](supabase/stage2_security.sql)), triggers, column-level grants, Storage policies, and JWT verification inside Edge Functions.
- **Never commit** `SUPABASE_SERVICE_ROLE_KEY`, database passwords, `.env` files, or `GEMINI_API_KEY`.
- `DEV_FIXTURES` is set to `false` in [js/config.js](js/config.js) so production builds never mix sample fixtures with Supabase data.

---

## 9. Installation & Local Development

CampusKart's frontend requires **no bundler or build step**. Any static HTTP server works locally:

```bash
# 1. Clone the repository
git clone https://github.com/Yash02092006/campuskart.git
cd campuskart

# 2. Serve the frontend locally (example using Python 3)
python -m http.server 8765 --bind 127.0.0.1
```

Then open **http://127.0.0.1:8765/** in your browser.

---

## 10. Supabase & Gemini Setup Instructions

### A. Database Schema & Security Policies (Supabase Dashboard SQL Editor)
1. Open your Supabase project → **SQL Editor**.
2. Run [supabase/stage1_schema.sql](supabase/stage1_schema.sql) first to create tables, indexes, `public_profiles`, helper RPCs, triggers, and hardened column-level grants.
3. Run [supabase/stage2_security.sql](supabase/stage2_security.sql) second to enable Row Level Security policies, create/configure the `listing-images` Storage bucket, and enable Realtime on `conversations` and `messages`.
4. Under **Authentication → Providers → Email**, keep **Confirm email** enabled.
5. *(Optional Admin Promotion)* After signing up your account in the app UI, promote yourself to admin manually in Supabase SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE id = '<your-auth-user-uuid>';
   ```

### B. Frontend Configuration ([js/config.js](js/config.js))
Confirm these public settings match your Supabase project:
- `SUPABASE_URL`: Your project URL (`https://<project-ref>.supabase.co`)
- `SUPABASE_ANON_KEY`: Your public anon or publishable key (`sb_publishable_...`)
- `SUPABASE_STORAGE_BUCKET`: `"listing-images"`
- `DEV_FIXTURES`: `false`
- `GEMINI_ENABLED`: `true`
- `GEMINI_FUNCTION_NAME`: `"generate-listing-ai"`

### C. Environment Variables & Secrets Reference
| Variable | Where Stored | Required? | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Supabase Edge Function Secret | Yes (for live AI) | Google AI Studio API key used exclusively server-side |
| `GEMINI_MODEL` | Supabase Edge Function Secret | No (optional) | Overrides default `gemini-3.5-flash-lite` model |
| `SUPABASE_URL` | Auto-injected by Supabase + public in `js/config.js` | Yes | Supabase project endpoint |
| `SUPABASE_ANON_KEY` | Auto-injected by Supabase + public in `js/config.js` | Yes | Public client/anon key used to scope JWT verification |

### D. Edge Function Deployment (Gemini AI)
Install the [Supabase CLI](https://supabase.com/docs/guides/cli) (`>= v1.x`) and deploy `generate-listing-ai`:

```bash
# 1. Authenticate Supabase CLI and link your project
supabase login
supabase link --project-ref <your-project-ref>

# 2. Set your Google Gemini API key strictly on the server (never in JS or Git)
supabase secrets set GEMINI_API_KEY=your_google_ai_studio_api_key

# Optional: override the default model (defaults to gemini-3.5-flash-lite)
supabase secrets set GEMINI_MODEL=gemini-3.5-flash-lite

# 3. Deploy only the AI Edge Function
supabase functions deploy generate-listing-ai
```

> **Note for `sb_publishable_...` / Asymmetric JWT Projects:** If your deployed Edge Function gateway returns `401 Invalid JWT` before reaching `index.ts`, redeploy with `supabase functions deploy generate-listing-ai --no-verify-jwt`. Caller authentication is still enforced inside [index.ts](supabase/functions/generate-listing-ai/index.ts) via `supabase.auth.getUser()`.

---

## 11. Testing Instructions

### 1. Frontend & Fallback Helper Verification (Local)
1. Start the static server (`python -m http.server 8765 --bind 127.0.0.1`) and open `http://127.0.0.1:8765/`.
2. Navigate to **Sell Item** and test the **Smart Listing Helper**:
   - Click **Generate Suggestion** empty → confirms inline validation prompt appears.
   - Fill Product Title, Category, Condition, optional prices/details, and click **Generate Suggestion** while signed out → confirms button locks during execution, unlocks cleanly, and displays a transparent rule-based fallback notice (`"Sign in to use Gemini AI — showing rule-based estimate instead."`) with editable price, editable description, reasoning, estimate disclaimer, and tips.
   - Edit the price/description and click **Use this suggestion** → confirms `#sell-form` populates without auto-submitting.
   - Toggle Dark/Light mode using the navbar theme switch and verify readability.

### 2. Live Deployed End-to-End Check (After Deploying Edge Function & Setting `GEMINI_API_KEY`)
1. Sign up with a real email address, confirm the email link, and sign in.
2. Open **Sell Item**, fill the Smart Listing Helper, and click **Generate Suggestion**.
3. Verify the status banner reports **Generated with Gemini AI — review and edit before applying**.
4. Test publishing an active listing with an image, toggling wishlist, opening a private buyer–seller chat from a second account, toggling optional calling consent, and updating listing status (`RESERVED` / `SOLD` / `REMOVED`).

### 3. Preserved AWS SAM Backend Unit Tests (Mocked)
To run the Jest unit tests included in the preserved AWS scaffold (`backend/`):

```bash
cd backend
npm install
npm test
```

*(Uses `aws-sdk-client-mock` — no real AWS deployment is needed to run `backend/tests/*`.)*

---

## 12. Current Limitations

- **Edge Function Deployment Pending**: `generate-listing-ai` has not been deployed and `GEMINI_API_KEY` has not been provisioned on the Supabase project yet; therefore, live Gemini API generation, quota handling (`429`), and authenticated Supabase database/chat/storage actions have not been verified against live services in this environment.
- **No In-App Admin Dashboard UI**: Admin account promotion (`role = 'admin'`) and moderation report review currently rely on direct queries in the Supabase Dashboard SQL Editor.
- **Single Campus Enabled Initially**: Only `lpu` is enabled in `CAMPUSES` ([js/config.js](js/config.js)) and in PostgreSQL `CHECK (campus IN ('lpu'))` constraints.
- **No Automated Student ID Verification**: Users can register with any valid email address (with email confirmation); selecting LPU represents campus community choice, not institutional verification.
- **Single Image Upload in Sell Form**: While `listings.image_paths` supports up to 5 paths in PostgreSQL, the frontend Sell form currently uploads 1 cover image.
- **In-Memory Rate Limiter**: The per-user sliding window (`8/min`, `40/hr`) in `generate-listing-ai` is scoped to each Edge Function isolate rather than shared across regions/cold starts.
- **Preserved AWS Scaffold Standalone**: `backend/` is not wired to the active frontend, and `backend/samconfig.toml` keeps `AllowedOrigin=*` as a dev default.

---

## 13. Future Improvements

- Deploy `generate-listing-ai` and add a persistent rate-limit table or Upstash Redis counter for multi-instance limits.
- Enable multi-image upload (up to 5 photos) with client compression and drag-and-drop ordering.
- Build an admin moderation view for `reports`, suspended accounts, and featured listings.
- Add optional `.edu` / university domain verification badges alongside multi-campus expansion (`CAMPUSES` + migration).
- Add push/email notifications for unread chat messages.

---

## 14. Team Contributions

| Team Member | Role | Contributions |
| --- | --- | --- |
| **[Member Name 1]** | Frontend & UI/UX | Responsive layout, Dark/Light theme, Search/Filters, Sell form & Smart Helper UX |
| **[Member Name 2]** | Supabase Backend & Security | 6-table PostgreSQL schema, triggers, RLS policies, Storage & Realtime setup |
| **[Member Name 3]** | AI Integration & Edge Functions | `generate-listing-ai` Edge Function, Gemini Interactions API schema & prompt safety |
| **[Member Name 4]** | Architecture, Docs & Testing | Early AWS SAM scaffold exploration, QA verification, GitHub & submission docs |

*(Update team member names and exact roles before final submission.)*

---

## 15. Hackathon Acknowledgement

Built for the **AWS Hackathon** as a student-focused campus marketplace project, combining **Supabase**, **Google Gemini**, **Vanilla Web Technologies**, and an explored **AWS SAM** serverless backend reference (`backend/`).
