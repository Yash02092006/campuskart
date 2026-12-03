-- =============================================================================
-- CampusKart — Stage 2: Row Level Security (RLS), Storage & Realtime Security
-- =============================================================================
-- Target: Supabase PostgreSQL (15+)
-- Prerequisite: Run supabase/stage1_schema.sql first.
-- Idempotent: Safe to re-run (drops & recreates policies cleanly).
-- =============================================================================

-- =============================================================================
-- 1. ENABLE ROW LEVEL SECURITY ON ALL SIX TABLES
-- =============================================================================

ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages      ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 2. PROFILES RLS POLICIES
--    Note: Column-level SELECT on profiles only exposes (id, full_name,
--    campus, created_at) to anon/authenticated. Private columns (role,
--    account_status, allow_calls, contact_phone) cannot be selected directly.
--    public_profiles view uses security_invoker = true over these policies.
-- =============================================================================

DROP POLICY IF EXISTS "profiles_select_public" ON public.profiles;
CREATE POLICY "profiles_select_public"
  ON public.profiles
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = id
    AND public.is_account_active(auth.uid())
  )
  WITH CHECK (
    auth.uid() = id
    AND public.is_account_active(auth.uid())
  );

-- =============================================================================
-- 3. LISTINGS RLS POLICIES
--    - Public visitors (anon) see ONLY ACTIVE listings from active sellers.
--    - Authenticated users also see their own listings (any status),
--      listings in their existing conversations, wishlisted items (with status
--      labels in UI), and admins see everything.
--    - Suspended accounts cannot create or edit listings, and their ACTIVE
--      listings are immediately hidden from public browsing.
-- =============================================================================

DROP POLICY IF EXISTS "listings_select_anon" ON public.listings;
CREATE POLICY "listings_select_anon"
  ON public.listings
  FOR SELECT
  TO anon
  USING (
    status = 'ACTIVE'
    AND public.is_account_active(seller_id)
  );

DROP POLICY IF EXISTS "listings_select_authenticated" ON public.listings;
CREATE POLICY "listings_select_authenticated"
  ON public.listings
  FOR SELECT
  TO authenticated
  USING (
    (status = 'ACTIVE' AND public.is_account_active(seller_id))
    OR auth.uid() = seller_id
    OR public.is_listing_chat_participant(id)
    OR public.is_in_my_wishlist(id)
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "listings_insert_own" ON public.listings;
CREATE POLICY "listings_insert_own"
  ON public.listings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = seller_id
    AND public.is_account_active(auth.uid())
    AND status = 'ACTIVE'
    AND is_featured = false
    AND removed_by_admin = false
  );

DROP POLICY IF EXISTS "listings_update_own" ON public.listings;
CREATE POLICY "listings_update_own"
  ON public.listings
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = seller_id
    AND public.is_account_active(auth.uid())
    AND status <> 'REMOVED'
  )
  WITH CHECK (
    auth.uid() = seller_id
    AND public.is_account_active(auth.uid())
  );

DROP POLICY IF EXISTS "listings_update_admin" ON public.listings;
CREATE POLICY "listings_update_admin"
  ON public.listings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================================
-- 4. WISHLISTS RLS POLICIES
--    Strictly private to the owner. Only ACTIVE listings from active sellers
--    can be added to wishlists.
-- =============================================================================

DROP POLICY IF EXISTS "wishlists_select_own" ON public.wishlists;
CREATE POLICY "wishlists_select_own"
  ON public.wishlists
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "wishlists_insert_own" ON public.wishlists;
CREATE POLICY "wishlists_insert_own"
  ON public.wishlists
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND public.is_account_active(auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.listings l
      WHERE l.id = listing_id
        AND l.status = 'ACTIVE'
        AND public.is_account_active(l.seller_id)
    )
  );

DROP POLICY IF EXISTS "wishlists_delete_own" ON public.wishlists;
CREATE POLICY "wishlists_delete_own"
  ON public.wishlists
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- =============================================================================
-- 5. REPORTS RLS POLICIES
--    Reports are admin-only for reading and moderation. Active signed-in users
--    can submit PENDING reports against non-removed listings they do not own.
-- =============================================================================

DROP POLICY IF EXISTS "reports_select_admin" ON public.reports;
CREATE POLICY "reports_select_admin"
  ON public.reports
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "reports_insert_authenticated" ON public.reports;
CREATE POLICY "reports_insert_authenticated"
  ON public.reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reporter_id
    AND public.is_account_active(auth.uid())
    AND status = 'PENDING'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND admin_notes IS NULL
    AND EXISTS (
      SELECT 1
      FROM public.listings l
      WHERE l.id = listing_id
        AND l.status <> 'REMOVED'
        AND l.seller_id <> auth.uid()
    )
  );

DROP POLICY IF EXISTS "reports_update_admin" ON public.reports;
CREATE POLICY "reports_update_admin"
  ON public.reports
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================================
-- 6. CONVERSATIONS RLS POLICIES
--    Strictly private to buyer and seller. Direct UPDATE/DELETE blocked;
--    read timestamps are updated exclusively via mark_conversation_read().
-- =============================================================================

DROP POLICY IF EXISTS "conversations_select_participants" ON public.conversations;
CREATE POLICY "conversations_select_participants"
  ON public.conversations
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = buyer_id
    OR auth.uid() = seller_id
  );

DROP POLICY IF EXISTS "conversations_insert_buyer" ON public.conversations;
CREATE POLICY "conversations_insert_buyer"
  ON public.conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = buyer_id
    AND buyer_id <> seller_id
    AND public.is_account_active(auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.listings l
      WHERE l.id = listing_id
        AND l.status = 'ACTIVE'
        AND l.seller_id = seller_id
        AND public.is_account_active(l.seller_id)
    )
  );

-- =============================================================================
-- 7. MESSAGES RLS POLICIES
--    Strictly private to conversation participants.
--    New messages allowed ONLY when parent listing is ACTIVE or RESERVED
--    and both participants are active (SOLD & REMOVED are read-only).
-- =============================================================================

DROP POLICY IF EXISTS "messages_select_participants" ON public.messages;
CREATE POLICY "messages_select_participants"
  ON public.messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "messages_insert_participant" ON public.messages;
CREATE POLICY "messages_insert_participant"
  ON public.messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND public.is_account_active(auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.conversations c
      JOIN public.listings l ON l.id = c.listing_id
      WHERE c.id = conversation_id
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
        AND l.status IN ('ACTIVE', 'RESERVED')
        AND public.is_account_active(c.buyer_id)
        AND public.is_account_active(c.seller_id)
    )
  );

-- =============================================================================
-- 8. STORAGE BUCKET & FOLDER POLICIES (listings/{user_id}/{filename})
--    Public bucket allows fast image viewing by public visitors while keeping
--    uploads, overwrites, and deletions strictly locked to the folder owner.
--    Note: PostgreSQL arrays are 1-indexed:
--      [1] = 'listings', [2] = '{user_id}'
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-images',
  'listing-images',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public             = EXCLUDED.public,
  file_size_limit    = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "listing_images_public_select" ON storage.objects;
CREATE POLICY "listing_images_public_select"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "listing_images_owner_insert" ON storage.objects;
CREATE POLICY "listing_images_owner_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'listing-images'
    AND public.is_account_active(auth.uid())
    AND array_length(storage.foldername(name), 1) = 2
    AND (storage.foldername(name))[1] = 'listings'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

DROP POLICY IF EXISTS "listing_images_owner_update" ON storage.objects;
CREATE POLICY "listing_images_owner_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'listing-images'
    AND public.is_account_active(auth.uid())
    AND array_length(storage.foldername(name), 1) = 2
    AND (storage.foldername(name))[1] = 'listings'
    AND (storage.foldername(name))[2] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'listing-images'
    AND public.is_account_active(auth.uid())
    AND array_length(storage.foldername(name), 1) = 2
    AND (storage.foldername(name))[1] = 'listings'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

DROP POLICY IF EXISTS "listing_images_owner_or_admin_delete" ON storage.objects;
CREATE POLICY "listing_images_owner_or_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'listing-images'
    AND (
      (
        array_length(storage.foldername(name), 1) = 2
        AND (storage.foldername(name))[1] = 'listings'
        AND (storage.foldername(name))[2] = auth.uid()::text
      )
      OR public.is_admin()
    )
  );

-- =============================================================================
-- 9. REALTIME PUBLICATION (Postgres Changes with RLS enforcement)
-- =============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'messages'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'conversations'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
    END IF;
  END IF;
END
$$;
