-- =============================================================================
-- CampusKart — Stage 1: Database Schema, Public View, Functions & Triggers
-- =============================================================================
-- Target: Supabase PostgreSQL (15+)
-- Idempotent: Safe to re-run without destroying existing data.
-- Note: Do NOT put RLS policies here — those live in supabase/stage2_security.sql.
-- =============================================================================

-- Enable UUID generation (pgcrypto is available in Supabase by default)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================================
-- 1. TABLES (ordered by foreign-key dependencies)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1.1 profiles
-- Stores user profile, campus selection, role, account status, and private
-- optional phone-call preferences. Sensitive columns are protected by column
-- privileges and triggers (never exposed through public_profiles).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id             uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  full_name      text NOT NULL,
  campus         text NOT NULL DEFAULT 'lpu',
  role           text NOT NULL DEFAULT 'member',
  account_status text NOT NULL DEFAULT 'active',
  allow_calls    boolean NOT NULL DEFAULT false,
  contact_phone  text NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT profiles_full_name_length
    CHECK (char_length(trim(full_name)) BETWEEN 1 AND 100),
  CONSTRAINT profiles_campus_check
    CHECK (campus IN ('lpu')),
  CONSTRAINT profiles_role_check
    CHECK (role IN ('member', 'admin')),
  CONSTRAINT profiles_account_status_check
    CHECK (account_status IN ('active', 'suspended', 'deactivated')),
  CONSTRAINT profiles_contact_phone_format
    CHECK (contact_phone IS NULL OR trim(contact_phone) ~ '^[0-9+\-\s()]{7,20}$'),
  CONSTRAINT profiles_allow_calls_requires_phone
    CHECK (
      NOT allow_calls
      OR (contact_phone IS NOT NULL AND char_length(trim(contact_phone)) BETWEEN 7 AND 20)
    )
);

-- -----------------------------------------------------------------------------
-- 1.2 listings
-- Marketplace items scoped to a campus community. Never stores contact_phone.
-- Soft deletion uses status = 'REMOVED' to preserve chat & report history.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.listings (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id        uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  campus           text NOT NULL DEFAULT 'lpu',
  title            text NOT NULL,
  description      text NOT NULL,
  category         text NOT NULL,
  condition        text NOT NULL,
  pickup_location  text NOT NULL,
  hostel_details   text NULL,
  price            numeric(10, 2) NOT NULL,
  original_price   numeric(10, 2) NULL,
  image_paths      text[] NOT NULL DEFAULT '{}',
  status           text NOT NULL DEFAULT 'ACTIVE',
  is_featured      boolean NOT NULL DEFAULT false,
  removed_by_admin boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT listings_campus_check
    CHECK (campus IN ('lpu')),
  CONSTRAINT listings_title_length
    CHECK (char_length(trim(title)) BETWEEN 1 AND 80),
  CONSTRAINT listings_description_length
    CHECK (char_length(trim(description)) BETWEEN 1 AND 500),
  CONSTRAINT listings_category_check
    CHECK (category IN (
      'Books', 'Electronics', 'Stationery', 'Furniture',
      'Sports', 'Hostel Essentials', 'Clothing', 'Other'
    )),
  CONSTRAINT listings_condition_check
    CHECK (condition IN ('New', 'Like New', 'Good', 'Used')),
  CONSTRAINT listings_pickup_location_check
    CHECK (pickup_location IN (
      'University Main Gate', 'Academic Block', 'Library Block',
      'Food Court', 'Hostel', 'Sports Complex', 'Other'
    )),
  CONSTRAINT listings_hostel_details_length
    CHECK (hostel_details IS NULL OR char_length(trim(hostel_details)) <= 100),
  CONSTRAINT listings_price_positive
    CHECK (price > 0),
  CONSTRAINT listings_original_price_check
    CHECK (original_price IS NULL OR original_price > price),
  CONSTRAINT listings_image_paths_max
    CHECK (cardinality(image_paths) <= 5),
  CONSTRAINT listings_status_check
    CHECK (status IN ('ACTIVE', 'RESERVED', 'SOLD', 'REMOVED'))
);

-- -----------------------------------------------------------------------------
-- 1.3 wishlists
-- Private user bookmarks. Composite PK prevents duplicate saves.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wishlists (
  user_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT wishlists_pkey PRIMARY KEY (user_id, listing_id)
);

-- -----------------------------------------------------------------------------
-- 1.4 reports
-- Abuse/scam flags on listings. Admin-only readable and moderatable.
-- Uses ON DELETE RESTRICT on listing/reporter so moderation history survives.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reports (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  listing_id  uuid NOT NULL REFERENCES public.listings(id) ON DELETE RESTRICT,
  reason      text NOT NULL,
  description text NOT NULL DEFAULT '',
  status      text NOT NULL DEFAULT 'PENDING',
  reviewed_by uuid NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz NULL,
  admin_notes text NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT reports_reason_check
    CHECK (reason IN ('misleading', 'suspicious', 'price', 'inappropriate', 'other')),
  CONSTRAINT reports_description_length
    CHECK (char_length(description) <= 300),
  CONSTRAINT reports_status_check
    CHECK (status IN ('PENDING', 'REVIEWED', 'RESOLVED', 'REJECTED')),
  CONSTRAINT reports_admin_notes_length
    CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 1000)
);

-- -----------------------------------------------------------------------------
-- 1.5 conversations
-- Private buyer-seller thread per listing. Prevents duplicate threads and self-chat.
-- Tracks per-participant read timestamps for unread badges.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id          uuid NOT NULL REFERENCES public.listings(id) ON DELETE RESTRICT,
  buyer_id            uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  seller_id           uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  last_message_at     timestamptz NOT NULL DEFAULT now(),
  buyer_last_read_at  timestamptz NOT NULL DEFAULT now(),
  seller_last_read_at timestamptz NULL,
  created_at          timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT conversations_no_self_chat
    CHECK (buyer_id <> seller_id),
  CONSTRAINT conversations_unique_buyer_listing
    UNIQUE (listing_id, buyer_id)
);

-- -----------------------------------------------------------------------------
-- 1.6 messages
-- Immutable messages belonging to a conversation.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id       uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  body            text NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT messages_body_length
    CHECK (char_length(trim(body)) BETWEEN 1 AND 1000)
);

-- =============================================================================
-- 2. INDEXES
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_listings_status_created
  ON public.listings (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_listings_campus_status_created
  ON public.listings (campus, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_listings_active_category_created
  ON public.listings (category, created_at DESC)
  WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_listings_active_featured_created
  ON public.listings (created_at DESC)
  WHERE is_featured = true AND status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_listings_seller_created
  ON public.listings (seller_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_wishlists_listing
  ON public.wishlists (listing_id);

CREATE INDEX IF NOT EXISTS idx_reports_status_created
  ON public.reports (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reports_listing
  ON public.reports (listing_id);

-- Prevent a user from spamming multiple simultaneous PENDING reports on one listing
CREATE UNIQUE INDEX IF NOT EXISTS uq_reports_one_pending_per_user_listing
  ON public.reports (reporter_id, listing_id)
  WHERE status = 'PENDING';

CREATE INDEX IF NOT EXISTS idx_conversations_buyer_last_msg
  ON public.conversations (buyer_id, last_message_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_seller_last_msg
  ON public.conversations (seller_id, last_message_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_listing
  ON public.conversations (listing_id);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_created
  ON public.messages (conversation_id, created_at ASC);

-- =============================================================================
-- 3. PUBLIC-SAFE VIEW & COLUMN-LEVEL TABLE GRANTS
-- =============================================================================

-- Security-invoker view exposing ONLY non-sensitive public profile fields.
-- Excludes role, account_status, allow_calls, contact_phone, and email.
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = true) AS
SELECT
  id,
  full_name,
  campus,
  created_at
FROM public.profiles;

-- Lock down profiles privileges so anon/authenticated can ONLY read public
-- display columns and update ONLY user-editable fields.
REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, full_name, campus, created_at) ON public.profiles TO anon, authenticated;
GRANT UPDATE (full_name, campus, allow_calls, contact_phone) ON public.profiles TO authenticated;

-- Public view grants
REVOKE ALL ON public.public_profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Explicit table & column-level privileges for remaining tables (RLS still enforces row access)
REVOKE ALL ON public.listings FROM PUBLIC, anon, authenticated;
REVOKE INSERT ON public.listings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.listings TO anon, authenticated;
GRANT INSERT (
  seller_id,
  campus,
  title,
  description,
  category,
  condition,
  pickup_location,
  hostel_details,
  price,
  original_price,
  image_paths,
  status
) ON public.listings TO authenticated;
GRANT UPDATE ON public.listings TO authenticated;

REVOKE ALL ON public.wishlists FROM PUBLIC, anon, authenticated;
REVOKE INSERT ON public.wishlists FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.wishlists TO authenticated;
GRANT INSERT (user_id, listing_id) ON public.wishlists TO authenticated;

REVOKE ALL ON public.reports FROM PUBLIC, anon, authenticated;
REVOKE INSERT ON public.reports FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.reports TO authenticated;
GRANT INSERT (reporter_id, listing_id, reason, description) ON public.reports TO authenticated;

REVOKE ALL ON public.conversations FROM PUBLIC, anon, authenticated;
REVOKE INSERT ON public.conversations FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.conversations TO authenticated;
GRANT INSERT (listing_id, buyer_id) ON public.conversations TO authenticated;

REVOKE ALL ON public.messages FROM PUBLIC, anon, authenticated;
REVOKE INSERT ON public.messages FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.messages TO authenticated;
GRANT INSERT (conversation_id, sender_id, body) ON public.messages TO authenticated;

-- =============================================================================
-- 4. SECURITY HELPER FUNCTIONS (SECURITY DEFINER, locked search_path)
-- =============================================================================

-- Returns true only if the current user is an active admin.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'admin'
        AND p.account_status = 'active'
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- Returns true if the given user ID exists and has account_status = 'active'.
CREATE OR REPLACE FUNCTION public.is_account_active(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = p_user_id
      AND p.account_status = 'active'
  );
$$;

REVOKE ALL ON FUNCTION public.is_account_active(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_account_active(uuid) TO anon, authenticated;

-- Returns true if the current authenticated user participates in a chat on p_listing_id.
CREATE OR REPLACE FUNCTION public.is_listing_chat_participant(p_listing_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.conversations c
      WHERE c.listing_id = p_listing_id
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    );
$$;

REVOKE ALL ON FUNCTION public.is_listing_chat_participant(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_listing_chat_participant(uuid) TO authenticated;

-- Returns true if p_listing_id is in the current authenticated user's wishlist.
CREATE OR REPLACE FUNCTION public.is_in_my_wishlist(p_listing_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.wishlists w
      WHERE w.user_id = auth.uid()
        AND w.listing_id = p_listing_id
    );
$$;

REVOKE ALL ON FUNCTION public.is_in_my_wishlist(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_in_my_wishlist(uuid) TO authenticated;

-- =============================================================================
-- 5. CLIENT RPC FUNCTIONS (Authorized Private Profile, Calling & Read Receipts)
-- =============================================================================

-- Fetch the signed-in user's own private profile settings (never anyone else's).
CREATE OR REPLACE FUNCTION public.get_my_profile()
RETURNS TABLE (
  id             uuid,
  full_name      text,
  campus         text,
  role           text,
  account_status text,
  allow_calls    boolean,
  contact_phone  text,
  created_at     timestamptz,
  updated_at     timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.full_name,
    p.campus,
    p.role,
    p.account_status,
    p.allow_calls,
    p.contact_phone,
    p.created_at,
    p.updated_at
  FROM public.profiles p
  WHERE p.id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO authenticated;

-- Check whether Call Seller button should be shown on an ACTIVE listing (boolean only).
CREATE OR REPLACE FUNCTION public.can_call_listing_seller(p_listing_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND public.is_account_active(auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.listings l
      JOIN public.profiles s ON s.id = l.seller_id
      WHERE l.id = p_listing_id
        AND l.status = 'ACTIVE'
        AND l.seller_id <> auth.uid()
        AND s.account_status = 'active'
        AND s.allow_calls = true
        AND s.contact_phone IS NOT NULL
        AND char_length(trim(s.contact_phone)) BETWEEN 7 AND 20
    );
$$;

REVOKE ALL ON FUNCTION public.can_call_listing_seller(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_call_listing_seller(uuid) TO authenticated;

-- Reveal seller phone number strictly on demand when all authorization checks pass.
-- Blocks RESERVED, SOLD, REMOVED listings and suspended/deactivated accounts.
CREATE OR REPLACE FUNCTION public.get_seller_contact(p_listing_id uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_listing_status  text;
  v_seller_id       uuid;
  v_seller_status   text;
  v_allow_calls     boolean;
  v_contact_phone   text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Please sign in to view seller phone contact.' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_account_active(auth.uid()) THEN
    RAISE EXCEPTION 'Your account is not permitted to access seller contact details.' USING ERRCODE = '42501';
  END IF;

  SELECT
    l.status,
    l.seller_id,
    s.account_status,
    s.allow_calls,
    s.contact_phone
  INTO
    v_listing_status,
    v_seller_id,
    v_seller_status,
    v_allow_calls,
    v_contact_phone
  FROM public.listings l
  JOIN public.profiles s ON s.id = l.seller_id
  WHERE l.id = p_listing_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing not found.' USING ERRCODE = 'P0002';
  END IF;

  IF v_listing_status <> 'ACTIVE' THEN
    RAISE EXCEPTION 'Phone contact is only available for active listings.' USING ERRCODE = '42501';
  END IF;

  IF v_seller_status <> 'active' THEN
    RAISE EXCEPTION 'Seller contact is unavailable.' USING ERRCODE = '42501';
  END IF;

  IF NOT v_allow_calls OR v_contact_phone IS NULL OR trim(v_contact_phone) = '' THEN
    RAISE EXCEPTION 'This seller has not enabled phone calls.' USING ERRCODE = '42501';
  END IF;

  RETURN trim(v_contact_phone);
END;
$$;

REVOKE ALL ON FUNCTION public.get_seller_contact(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_seller_contact(uuid) TO authenticated;

-- Safely update ONLY the caller's own unread cursor on a conversation.
CREATE OR REPLACE FUNCTION public.mark_conversation_read(p_conversation_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_buyer_id  uuid;
  v_seller_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_account_active(auth.uid()) THEN
    RAISE EXCEPTION 'Active authenticated account required.' USING ERRCODE = '42501';
  END IF;

  SELECT c.buyer_id, c.seller_id
  INTO v_buyer_id, v_seller_id
  FROM public.conversations c
  WHERE c.id = p_conversation_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Conversation not found.' USING ERRCODE = 'P0002';
  END IF;

  IF auth.uid() = v_buyer_id THEN
    UPDATE public.conversations
    SET buyer_last_read_at = now()
    WHERE id = p_conversation_id;
  ELSIF auth.uid() = v_seller_id THEN
    UPDATE public.conversations
    SET seller_last_read_at = now()
    WHERE id = p_conversation_id;
  ELSE
    RAISE EXCEPTION 'You are not a participant in this conversation.' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_conversation_read(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_conversation_read(uuid) TO authenticated;

-- =============================================================================
-- 6. TRIGGERS & TRIGGER FUNCTIONS
-- =============================================================================

-- 6.1 Auto-maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_listings_updated_at ON public.listings;
CREATE TRIGGER trg_listings_updated_at
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_reports_updated_at ON public.reports;
CREATE TRIGGER trg_reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6.2 Auto-create profile row when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_full_name text;
  v_campus    text;
BEGIN
  v_full_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
    'CampusKart Member'
  );
  v_full_name := left(v_full_name, 100);

  v_campus := lower(COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'campus'), ''), 'lpu'));
  IF v_campus NOT IN ('lpu') THEN
    v_campus := 'lpu';
  END IF;

  INSERT INTO public.profiles (id, full_name, campus, role, account_status)
  VALUES (NEW.id, v_full_name, v_campus, 'member', 'active')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 6.3 Protect privileged profile fields & normalize optional phone numbers
-- IMPORTANT: Runs as SECURITY INVOKER (default) so current_user reflects the
-- actual calling database role ('anon', 'authenticated', 'service_role', 'postgres'),
-- rather than being masked to the function owner by SECURITY DEFINER.
CREATE OR REPLACE FUNCTION public.protect_profile_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  -- Normalize blank phone input to NULL so format CHECK allows clearing phone
  NEW.contact_phone := NULLIF(trim(COALESCE(NEW.contact_phone, '')), '');

  -- Normalize full_name whitespace
  NEW.full_name := trim(NEW.full_name);

  -- Block client roles from tampering with protected fields on UPDATE
  IF TG_OP = 'UPDATE' AND current_user IN ('anon', 'authenticated') THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Profile ID cannot be modified.' USING ERRCODE = '42501';
    END IF;
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Only database administrators can modify roles.' USING ERRCODE = '42501';
    END IF;
    IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
      RAISE EXCEPTION 'Account status cannot be modified directly.' USING ERRCODE = '42501';
    END IF;
    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'created_at cannot be modified.' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_protect_fields ON public.profiles;
CREATE TRIGGER trg_profiles_protect_fields
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_fields();

-- 6.4 Protect listing ownership, campus consistency, featured flag & REMOVED lock
-- IMPORTANT: Runs as SECURITY INVOKER (default) so current_user reflects the
-- real caller ('authenticated' vs 'service_role'/'postgres'), while
-- public.is_admin() runs as SECURITY DEFINER to verify active admin status.
CREATE OR REPLACE FUNCTION public.protect_listing_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  v_is_privileged boolean;
BEGIN
  -- Always keep primary key and creation timestamp immutable for client API roles
  IF current_user IN ('anon', 'authenticated') THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Listing ID cannot be modified.' USING ERRCODE = '42501';
    END IF;
    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'created_at cannot be modified.' USING ERRCODE = '42501';
    END IF;
  END IF;

  v_is_privileged := (current_user NOT IN ('anon', 'authenticated')) OR public.is_admin();

  IF NOT v_is_privileged THEN
    IF NEW.seller_id IS DISTINCT FROM OLD.seller_id THEN
      RAISE EXCEPTION 'Listing seller cannot be changed.' USING ERRCODE = '42501';
    END IF;
    IF NEW.campus IS DISTINCT FROM OLD.campus THEN
      RAISE EXCEPTION 'Existing listing campus cannot be changed.' USING ERRCODE = '42501';
    END IF;
    IF NEW.is_featured IS DISTINCT FROM OLD.is_featured THEN
      RAISE EXCEPTION 'Only administrators can change featured status.' USING ERRCODE = '42501';
    END IF;
    IF NEW.removed_by_admin IS DISTINCT FROM OLD.removed_by_admin THEN
      RAISE EXCEPTION 'Moderation flags cannot be changed by sellers.' USING ERRCODE = '42501';
    END IF;
    IF OLD.status = 'REMOVED' AND NEW.status IS DISTINCT FROM 'REMOVED' THEN
      RAISE EXCEPTION 'A removed listing cannot be restored.' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_listings_protect_fields ON public.listings;
CREATE TRIGGER trg_listings_protect_fields
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_listing_fields();

-- 6.5 Enforce conversation integrity on creation (server-verified seller_id & active listing)
CREATE OR REPLACE FUNCTION public.validate_new_conversation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_listing_seller uuid;
  v_listing_status text;
BEGIN
  SELECT l.seller_id, l.status
  INTO v_listing_seller, v_listing_status
  FROM public.listings l
  WHERE l.id = NEW.listing_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing not found.' USING ERRCODE = 'P0002';
  END IF;

  IF v_listing_status <> 'ACTIVE' THEN
    RAISE EXCEPTION 'Conversations can only be started on active listings.' USING ERRCODE = '42501';
  END IF;

  -- Always derive seller_id authoritatively from the listing
  NEW.seller_id := v_listing_seller;

  IF NEW.buyer_id = NEW.seller_id THEN
    RAISE EXCEPTION 'You cannot start a conversation with yourself.' USING ERRCODE = '23514';
  END IF;

  IF NOT public.is_account_active(NEW.buyer_id) OR NOT public.is_account_active(NEW.seller_id) THEN
    RAISE EXCEPTION 'Conversations require active accounts.' USING ERRCODE = '42501';
  END IF;

  NEW.last_message_at     := now();
  NEW.buyer_last_read_at  := now();
  NEW.seller_last_read_at := NULL;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_conversations_validate_insert ON public.conversations;
CREATE TRIGGER trg_conversations_validate_insert
  BEFORE INSERT ON public.conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_new_conversation();

-- 6.6 Update conversation activity timestamp & sender read cursor on new message
CREATE OR REPLACE FUNCTION public.sync_conversation_on_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.conversations
  SET
    last_message_at = NEW.created_at,
    buyer_last_read_at = CASE
      WHEN buyer_id = NEW.sender_id THEN NEW.created_at
      ELSE buyer_last_read_at
    END,
    seller_last_read_at = CASE
      WHEN seller_id = NEW.sender_id THEN NEW.created_at
      ELSE seller_last_read_at
    END
  WHERE id = NEW.conversation_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_messages_sync_conversation ON public.messages;
CREATE TRIGGER trg_messages_sync_conversation
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_conversation_on_message();
