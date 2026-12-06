/**
 * CampusKart — Data & Realtime API Module (js/api.js)
 * ====================================================
 * Connects directly to Supabase (PostgreSQL, Storage, RPCs, Realtime)
 * when configured. Never fakes backend writes or mixes development
 * fixtures with live Supabase data.
 */

function _isLive() {
  return Boolean(window.CK_SUPABASE && window.CK_SUPABASE.isConfigured());
}

function _client() {
  return window.CK_SUPABASE && window.CK_SUPABASE.getClient();
}

function _notConfiguredError(actionLabel = "This feature") {
  return {
    ok:            false,
    notConfigured: true,
    error:         `${actionLabel} requires a live Supabase connection. Add your Supabase URL and public anon key in js/config.js.`,
  };
}

function _publicImageUrls(imagePaths = []) {
  const client = _client();
  const bucket = window.APP_CONFIG.SUPABASE_STORAGE_BUCKET;
  if (!client || !Array.isArray(imagePaths)) return [];
  return imagePaths.map((path) => {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")) {
      return path;
    }
    const { data } = client.storage.from(bucket).getPublicUrl(path);
    return data ? data.publicUrl : "";
  }).filter(Boolean);
}

async function _fetchPublicProfilesMap(userIds = []) {
  const client = _client();
  const unique = Array.from(new Set(userIds.filter(Boolean)));
  const map = {};
  if (!client || unique.length === 0) return map;

  const { data, error } = await client
    .from("public_profiles")
    .select("id, full_name, campus, created_at")
    .in("id", unique);

  if (!error && Array.isArray(data)) {
    data.forEach((p) => { map[p.id] = p; });
  }
  return map;
}

function _normalizeListing(row, profileMap = {}) {
  const sellerProfile = profileMap[row.seller_id] || null;
  const imagePaths = Array.isArray(row.image_paths) ? row.image_paths : [];
  const imageUrls  = _publicImageUrls(imagePaths);

  return {
    id:             row.id,
    sellerId:       row.seller_id,
    campus:         row.campus,
    title:          row.title,
    description:    row.description,
    category:       row.category,
    condition:      row.condition,
    pickupLocation: row.pickup_location,
    hostelDetails:  row.hostel_details,
    price:          Number(row.price),
    originalPrice:  row.original_price != null ? Number(row.original_price) : null,
    imagePaths,
    imageUrls,
    image:          imageUrls[0] || "",
    status:         row.status,
    featured:       Boolean(row.is_featured),
    removedByAdmin: Boolean(row.removed_by_admin),
    createdAt:      new Date(row.created_at).getTime(),
    createdAtIso:   row.created_at,
    seller:         sellerProfile ? sellerProfile.full_name : "Campus Member",
    sellerCampus:   sellerProfile ? sellerProfile.campus : row.campus,
  };
}

/* ─────────────────────────────────────────────────────
   PRODUCTS / LISTINGS
───────────────────────────────────────────────────── */

async function getProducts(filters = {}) {
  if (!_isLive()) {
    // Strictly development-only fixture list when Supabase is not configured
    const fixtures = window.APP_CONFIG && window.APP_CONFIG.DEV_FIXTURES
      ? (window.DEV_FIXTURES || [])
      : [];
    return {
      ok:   true,
      data: { items: fixtures, total: fixtures.length },
    };
  }

  try {
    const client = _client();
    let query = client
      .from("listings")
      .select("*")
      .eq("status", "ACTIVE")
      .order("created_at", { ascending: false });

    if (filters.campus && filters.campus !== "all") {
      query = query.eq("campus", filters.campus);
    }

    const { data, error } = await query;
    if (error) return { ok: false, error: error.message };

    const profileMap = await _fetchPublicProfilesMap((data || []).map((r) => r.seller_id));
    const items = (data || []).map((r) => _normalizeListing(r, profileMap));
    return { ok: true, data: { items, total: items.length } };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to load listings." };
  }
}

async function searchLiveProducts(queryText, campusId) {
  if (!_isLive()) return { ok: true, data: [] };
  const clean = (queryText || "").trim();
  if (!clean) return { ok: true, data: [] };

  try {
    const client = _client();
    let query = client
      .from("listings")
      .select("*")
      .eq("status", "ACTIVE")
      .order("created_at", { ascending: false })
      .limit(40);

    if (campusId && campusId !== "all") {
      query = query.eq("campus", campusId);
    }

    const { data, error } = await query;
    if (error) return { ok: false, error: error.message };

    const profileMap = await _fetchPublicProfilesMap((data || []).map((r) => r.seller_id));
    return { ok: true, data: (data || []).map((r) => _normalizeListing(r, profileMap)) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

async function getProduct(listingId) {
  if (!_isLive()) {
    const product = (window._ckProducts || []).find((p) => p.id === listingId);
    if (!product) return { ok: false, error: "Product not found." };
    return { ok: true, data: product };
  }

  try {
    const client = _client();
    const { data, error } = await client
      .from("listings")
      .select("*")
      .eq("id", listingId)
      .maybeSingle();

    if (error) return { ok: false, error: error.message };
    if (!data) return { ok: false, error: "Listing not found." };

    const profileMap = await _fetchPublicProfilesMap([data.seller_id]);
    return { ok: true, data: _normalizeListing(data, profileMap) };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to load product." };
  }
}

async function getMyListings() {
  if (!_isLive()) return { ok: true, data: [] };

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Authentication required." };

  try {
    const client = _client();
    const { data, error } = await client
      .from("listings")
      .select("*")
      .eq("seller_id", user.userId)
      .order("created_at", { ascending: false });

    if (error) return { ok: false, error: error.message };
    const profileMap = await _fetchPublicProfilesMap([user.userId]);
    return { ok: true, data: (data || []).map((r) => _normalizeListing(r, profileMap)) };
  } catch (err) {
    return { ok: false, error: err.message || "Could not load your listings." };
  }
}

async function uploadListingImage(file) {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    return { ok: false, error: "Only JPG, PNG, and WEBP images are allowed." };
  }
  const maxBytes = (window.APP_CONFIG.MAX_IMAGE_MB || 5) * 1024 * 1024;
  if (file.size > maxBytes) {
    return { ok: false, error: `Image must be smaller than ${window.APP_CONFIG.MAX_IMAGE_MB || 5} MB.` };
  }

  if (!_isLive()) return _notConfiguredError("Image upload");

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in before uploading images." };

  try {
    const client = _client();
    const bucket = window.APP_CONFIG.SUPABASE_STORAGE_BUCKET;
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
    const uniqueId = (crypto && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2);
    const objectPath = `listings/${user.userId}/${uniqueId}-${Date.now()}.${safeExt}`;

    const { error } = await client.storage
      .from(bucket)
      .upload(objectPath, file, {
        contentType:  file.type,
        cacheControl: "3600",
        upsert:       false,
      });

    if (error) return { ok: false, error: error.message };

    const { data: urlData } = client.storage.from(bucket).getPublicUrl(objectPath);
    return {
      ok:   true,
      data: { path: objectPath, publicUrl: urlData ? urlData.publicUrl : "" },
    };
  } catch (err) {
    return { ok: false, error: err.message || "Image upload failed." };
  }
}

async function deleteStorageImages(imagePaths = []) {
  if (!_isLive() || !Array.isArray(imagePaths) || imagePaths.length === 0) return { ok: true };
  const storageOnlyPaths = imagePaths.filter(
    (p) => typeof p === "string" && p.startsWith("listings/")
  );
  if (storageOnlyPaths.length === 0) return { ok: true };

  try {
    const client = _client();
    const bucket = window.APP_CONFIG.SUPABASE_STORAGE_BUCKET;
    const { error } = await client.storage.from(bucket).remove(storageOnlyPaths);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

async function createProduct(listingData) {
  if (!_isLive()) return _notConfiguredError("Publishing a listing");

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in to publish a listing." };

  try {
    const client = _client();
    const payload = {
      seller_id:       user.userId,
      campus:          listingData.campus || user.campus || window.CK_CAMPUS.defaultId(),
      title:           listingData.title,
      description:     listingData.description,
      category:        listingData.category,
      condition:       listingData.condition,
      pickup_location: listingData.pickupLocation,
      price:           listingData.price,
      original_price:  listingData.originalPrice || null,
      image_paths:     Array.isArray(listingData.imagePaths) ? listingData.imagePaths : [],
      status:          "ACTIVE",
    };

    const { data, error } = await client
      .from("listings")
      .insert(payload)
      .select("*")
      .single();

    if (error) return { ok: false, error: error.message };

    const profileMap = { [user.userId]: { id: user.userId, full_name: user.name, campus: user.campus } };
    return { ok: true, data: _normalizeListing(data, profileMap) };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to publish listing." };
  }
}

async function updateProductStatus(listingId, nextStatus, existingImagePaths = []) {
  if (!_isLive()) return _notConfiguredError("Updating listing status");

  try {
    const client = _client();
    const updateBody = { status: nextStatus };

    if (nextStatus === "REMOVED" && Array.isArray(existingImagePaths) && existingImagePaths.length > 0) {
      await deleteStorageImages(existingImagePaths);
      updateBody.image_paths = [];
    }

    const { data, error } = await client
      .from("listings")
      .update(updateBody)
      .eq("id", listingId)
      .select("*")
      .single();

    if (error) return { ok: false, error: error.message };
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to update listing status." };
  }
}

/* ─────────────────────────────────────────────────────
   WISHLIST
───────────────────────────────────────────────────── */

async function getWishlist() {
  if (!_isLive()) return { ok: true, data: { items: [] } };

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: true, data: { items: [] } };

  try {
    const client = _client();
    const { data: rows, error } = await client
      .from("wishlists")
      .select("listing_id, created_at")
      .eq("user_id", user.userId)
      .order("created_at", { ascending: false });

    if (error) return { ok: false, error: error.message };
    const listingIds = (rows || []).map((r) => r.listing_id);
    if (listingIds.length === 0) return { ok: true, data: { items: [] } };

    const { data: listings, error: lErr } = await client
      .from("listings")
      .select("*")
      .in("id", listingIds);

    if (lErr) return { ok: false, error: lErr.message };

    const profileMap = await _fetchPublicProfilesMap((listings || []).map((l) => l.seller_id));
    const listingMap = {};
    (listings || []).forEach((l) => {
      listingMap[l.id] = _normalizeListing(l, profileMap);
    });

    const items = listingIds
      .map((id) => listingMap[id] || { id, unavailable: true, status: "REMOVED", title: "Unavailable item" })
      .filter(Boolean);

    return { ok: true, data: { items } };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to load wishlist." };
  }
}

async function addToWishlist(listingId) {
  if (!_isLive()) return _notConfiguredError("Saving to wishlist");

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in to save items." };

  try {
    const client = _client();
    const { error } = await client
      .from("wishlists")
      .insert({ user_id: user.userId, listing_id: listingId });

    if (error && error.code !== "23505") return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

async function removeFromWishlist(listingId) {
  if (!_isLive()) return _notConfiguredError("Updating wishlist");

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Authentication required." };

  try {
    const client = _client();
    const { error } = await client
      .from("wishlists")
      .delete()
      .eq("user_id", user.userId)
      .eq("listing_id", listingId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/* ─────────────────────────────────────────────────────
   REPORTS
───────────────────────────────────────────────────── */

async function submitReport({ listingId, reason, description }) {
  if (!_isLive()) return _notConfiguredError("Reporting a listing");

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in to report a listing." };

  try {
    const client = _client();
    const { error } = await client
      .from("reports")
      .insert({
        reporter_id: user.userId,
        listing_id:  listingId,
        reason,
        description: (description || "").trim(),
      });

    if (error) {
      if (error.code === "23505") {
        return { ok: false, error: "You already have a pending report for this listing." };
      }
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message || "Report submission failed." };
  }
}

/* ─────────────────────────────────────────────────────
   PROFILE & PRIVATE SELLER CALLING
───────────────────────────────────────────────────── */

async function updateMyProfile({ fullName, campus, allowCalls, contactPhone }) {
  const cleanName  = (fullName || "").trim();
  const cleanPhone = (contactPhone || "").trim() || null;

  if (!cleanName || cleanName.length > 100) {
    return { ok: false, error: "Display name must be between 1 and 100 characters." };
  }
  if (allowCalls && (!cleanPhone || !/^[0-9+\-\s()]{7,20}$/.test(cleanPhone))) {
    return { ok: false, error: "Enter a valid phone number (7–20 digits/characters) before enabling calls." };
  }
  if (cleanPhone && !/^[0-9+\-\s()]{7,20}$/.test(cleanPhone)) {
    return { ok: false, error: "Phone number format is invalid." };
  }

  if (!_isLive()) return _notConfiguredError("Saving profile settings");

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Authentication required." };

  try {
    const client = _client();
    const { error } = await client
      .from("profiles")
      .update({
        full_name:     cleanName,
        campus:        campus || user.campus,
        allow_calls:   Boolean(allowCalls),
        contact_phone: cleanPhone,
      })
      .eq("id", user.userId);

    if (error) return { ok: false, error: error.message };
    if (window.AUTH) await window.AUTH.refreshProfile();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message || "Could not update profile." };
  }
}

async function canCallSeller(listingId) {
  if (!_isLive()) return { ok: true, data: false };
  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: true, data: false };

  try {
    const client = _client();
    const { data, error } = await client.rpc("can_call_listing_seller", { p_listing_id: listingId });
    if (error) return { ok: false, error: error.message, data: false };
    return { ok: true, data: Boolean(data) };
  } catch {
    return { ok: false, data: false };
  }
}

async function getSellerContact(listingId) {
  if (!_isLive()) return _notConfiguredError("Phone contact retrieval");

  try {
    const client = _client();
    const { data, error } = await client.rpc("get_seller_contact", { p_listing_id: listingId });
    if (error) return { ok: false, error: error.message };
    return { ok: true, data: { phone: data } };
  } catch (err) {
    return { ok: false, error: err.message || "Could not retrieve seller phone." };
  }
}

/* ─────────────────────────────────────────────────────
   INBOX, CONVERSATIONS, MESSAGES & REALTIME
───────────────────────────────────────────────────── */

async function getConversations() {
  if (!_isLive()) return { ok: true, data: [] };

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Authentication required." };

  try {
    const client = _client();
    const { data: convRows, error } = await client
      .from("conversations")
      .select("*")
      .or(`buyer_id.eq.${user.userId},seller_id.eq.${user.userId}`)
      .order("last_message_at", { ascending: false });

    if (error) return { ok: false, error: error.message };
    if (!convRows || convRows.length === 0) return { ok: true, data: [] };

    const listingIds = Array.from(new Set(convRows.map((c) => c.listing_id)));
    const userIds    = Array.from(new Set(convRows.flatMap((c) => [c.buyer_id, c.seller_id])));
    const convIds    = convRows.map((c) => c.id);

    const [{ data: listings }, profileMap, { data: msgTimes }] = await Promise.all([
      client.from("listings").select("id, title, price, status, image_paths, campus").in("id", listingIds),
      _fetchPublicProfilesMap(userIds),
      client.from("messages").select("conversation_id, sender_id, created_at").in("conversation_id", convIds),
    ]);

    const listingMap = {};
    (listings || []).forEach((l) => {
      const urls = _publicImageUrls(l.image_paths || []);
      listingMap[l.id] = {
        id:     l.id,
        title:  l.title,
        price:  Number(l.price),
        status: l.status,
        campus: l.campus,
        image:  urls[0] || "",
      };
    });

    const items = convRows.map((c) => {
      const isBuyer      = c.buyer_id === user.userId;
      const otherId      = isBuyer ? c.seller_id : c.buyer_id;
      const otherProfile = profileMap[otherId];
      const lastReadIso  = isBuyer ? c.buyer_last_read_at : c.seller_last_read_at;
      const lastReadMs   = lastReadIso ? new Date(lastReadIso).getTime() : 0;

      const unreadCount = (msgTimes || []).filter(
        (m) =>
          m.conversation_id === c.id &&
          m.sender_id !== user.userId &&
          new Date(m.created_at).getTime() > lastReadMs
      ).length;

      const listingInfo = listingMap[c.listing_id] || {
        id:     c.listing_id,
        title:  "Listing",
        price:  0,
        status: "REMOVED",
        image:  "",
      };

      return {
        id:               c.id,
        listingId:        c.listing_id,
        buyerId:          c.buyer_id,
        sellerId:         c.seller_id,
        isBuyer,
        otherUserName:    otherProfile ? otherProfile.full_name : "Deleted User",
        listingTitle:     listingInfo.title,
        listingPrice:     listingInfo.price,
        listingStatus:    listingInfo.status,
        listingImage:     listingInfo.image,
        lastMessageAt:    new Date(c.last_message_at).getTime(),
        buyerLastReadAt:  c.buyer_last_read_at ? new Date(c.buyer_last_read_at).getTime() : null,
        sellerLastReadAt: c.seller_last_read_at ? new Date(c.seller_last_read_at).getTime() : null,
        unreadCount,
      };
    });

    return { ok: true, data: items };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to load inbox." };
  }
}

async function getOrCreateConversation(product) {
  if (!_isLive()) return _notConfiguredError("In-app chat");
  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in to chat with the seller." };

  try {
    const client = _client();
    const { data: existing } = await client
      .from("conversations")
      .select("*")
      .eq("listing_id", product.id)
      .eq("buyer_id", user.userId)
      .maybeSingle();

    if (existing) return { ok: true, data: { id: existing.id } };

    const { data: inserted, error } = await client
      .from("conversations")
      .insert({
        listing_id: product.id,
        buyer_id:   user.userId,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        const { data: retry } = await client
          .from("conversations")
          .select("*")
          .eq("listing_id", product.id)
          .eq("buyer_id", user.userId)
          .single();
        if (retry) return { ok: true, data: { id: retry.id } };
      }
      return { ok: false, error: error.message };
    }

    return { ok: true, data: { id: inserted.id } };
  } catch (err) {
    return { ok: false, error: err.message || "Could not start conversation." };
  }
}

async function getMessages(conversationId) {
  if (!_isLive()) return { ok: true, data: [] };

  try {
    const client = _client();
    const { data, error } = await client
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (error) return { ok: false, error: error.message };
    const mapped = (data || []).map((m) => ({
      id:             m.id,
      conversationId: m.conversation_id,
      senderId:       m.sender_id,
      body:           m.body,
      createdAt:      new Date(m.created_at).getTime(),
    }));
    return { ok: true, data: mapped };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to load messages." };
  }
}

async function sendMessage(conversationId, body) {
  if (!_isLive()) return _notConfiguredError("Sending messages");

  const cleanBody = (body || "").trim();
  if (!cleanBody || cleanBody.length > 1000) {
    return { ok: false, error: "Message must be between 1 and 1000 characters." };
  }

  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in to send messages." };

  try {
    const client = _client();
    const { data, error } = await client
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_id:       user.userId,
        body:            cleanBody,
      })
      .select("*")
      .single();

    if (error) return { ok: false, error: error.message };
    return {
      ok:   true,
      data: {
        id:             data.id,
        conversationId: data.conversation_id,
        senderId:       data.sender_id,
        body:           data.body,
        createdAt:      new Date(data.created_at).getTime(),
      },
    };
  } catch (err) {
    return { ok: false, error: err.message || "Failed to send message." };
  }
}

async function markConversationRead(conversationId) {
  if (!_isLive()) return { ok: true };

  try {
    const client = _client();
    const { error } = await client.rpc("mark_conversation_read", { p_conversation_id: conversationId });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function subscribeToChatRealtime({ onMessage, onConversation }) {
  if (!_isLive()) return null;
  const client = _client();
  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!client || !user) return null;

  const channel = client
    .channel(`inbox-${user.userId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages" },
      (payload) => { if (onMessage && payload.new) onMessage(payload.new); }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "conversations" },
      (payload) => { if (onConversation && payload.new) onConversation(payload.new); }
    )
    .subscribe();

  return () => {
    try { client.removeChannel(channel); } catch {}
  };
}

/* ─────────────────────────────────────
   SMART LISTING AI (SUPABASE EDGE FUNCTION)
───────────────────────────────────── */
function _measureJsonUtf8Bytes(value) {
  const serialized = JSON.stringify(value);
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(serialized).byteLength;
  }
  return new Blob([serialized]).size;
}

function _formatMb(bytes) {
  return (Math.max(0, Number(bytes || 0)) / (1024 * 1024)).toFixed(2);
}

async function generateListingAi(payload = {}) {
  const cfg = window.APP_CONFIG || {};
  if (!_isLive()) {
    return {
      ok:       false,
      fallback: true,
      code:     "NOT_CONFIGURED",
      error:    "Live Supabase connection is not configured.",
    };
  }
  if (!cfg.GEMINI_ENABLED) {
    return {
      ok:       false,
      fallback: true,
      code:     "AI_DISABLED",
      error:    "Gemini AI helper is not enabled yet.",
    };
  }

  const maxImages = cfg.MAX_AI_IMAGES || 5;
  const maxSingleBytes = cfg.AI_SINGLE_IMAGE_MAX_BYTES || 1000000;
  const maxRequestBytes = cfg.AI_REQUEST_MAX_BYTES || 5500000;
  const rawImages = Array.isArray(payload.images) ? payload.images : [];

  if (rawImages.length > maxImages) {
    return {
      ok:       false,
      fallback: false,
      status:   400,
      code:     "TOO_MANY_IMAGES",
      error:    `You can analyze up to ${maxImages} images per request.`,
    };
  }

  for (let i = 0; i < rawImages.length; i++) {
    const b64 = typeof rawImages[i]?.data === "string" ? rawImages[i].data : "";
    const padding = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
    const estBinaryBytes = Math.floor((b64.length * 3) / 4) - padding;
    if (estBinaryBytes > maxSingleBytes) {
      return {
        ok:       false,
        fallback: false,
        status:   413,
        code:     "IMAGE_TOO_LARGE",
        error:    `Photo #${i + 1} (${_formatMb(estBinaryBytes)} MB) exceeds the 1 MB per-image AI limit.`,
      };
    }
  }

  const requestBody = {
    title:         payload.title || "",
    category:      payload.category || "",
    condition:     payload.condition || "",
    price:         payload.price ?? null,
    originalPrice: payload.originalPrice ?? null,
    age:           payload.age || "",
    details:       payload.details || "",
    images:        rawImages,
  };

  const payloadBytes = _measureJsonUtf8Bytes(requestBody);
  if (payloadBytes > maxRequestBytes) {
    return {
      ok:           false,
      fallback:     false,
      status:       413,
      code:         "PAYLOAD_TOO_LARGE",
      payloadBytes,
      error:        `AI request size (${_formatMb(payloadBytes)} MB) exceeds the ${_formatMb(maxRequestBytes)} MB upload limit. Remove a photo or use smaller images.`,
    };
  }

  const client = _client();
  if (!client) {
    return {
      ok:       false,
      fallback: true,
      code:     "NO_CLIENT",
      error:    "Supabase client is unavailable.",
    };
  }

  try {
    const { data: sessionData } = await client.auth.getSession();
    const token = sessionData && sessionData.session ? sessionData.session.access_token : "";
    if (!token) {
      return {
        ok:       false,
        fallback: true,
        code:     "AUTH_REQUIRED",
        error:    "Sign in to use Gemini AI suggestions.",
      };
    }

    const fnName = cfg.GEMINI_FUNCTION_NAME || "generate-listing-ai";
    const { data, error } = await client.functions.invoke(fnName, {
      body: requestBody,
    });

    if (error) {
      let status = 0;
      let serverBody = null;
      if (error.context && typeof error.context === "object" && typeof error.context.status === "number") {
        status = error.context.status;
        if (typeof error.context.clone === "function") {
          try {
            serverBody = await error.context.clone().json();
          } catch {}
        }
      }

      const code = (serverBody && serverBody.code) || "";
      const serverMsg = (serverBody && serverBody.error) || "";

      if (status === 413 || code === "PAYLOAD_TOO_LARGE") {
        const sentMb = _formatMb(payloadBytes);
        const detail = /request payload is too large/i.test(serverMsg)
          ? `Server rejected this ${sentMb} MB request (HTTP 413). Deploy the updated generate-listing-ai Edge Function in Supabase (6 MB limit) or retry with fewer photos.`
          : (serverMsg || `AI request (${sentMb} MB) exceeds the server payload limit. Try fewer or smaller photos.`);
        return {
          ok:           false,
          fallback:     false,
          status:       413,
          code:         "PAYLOAD_TOO_LARGE",
          payloadBytes,
          error:        detail,
        };
      }

      // Input validation errors should prompt the user instead of silently guessing.
      if (status === 400 || status === 415) {
        return {
          ok:       false,
          fallback: false,
          status,
          code:     code || "VALIDATION_ERROR",
          error:    serverMsg || "Please check your listing details and try again.",
        };
      }

      if (status === 401 || status === 403) {
        return {
          ok:       false,
          fallback: true,
          status,
          code:     code || "AUTH_REQUIRED",
          error:    serverMsg || "Sign in to use Gemini AI suggestions.",
        };
      }

      if (status === 429) {
        return {
          ok:       false,
          fallback: true,
          status:   429,
          code:     code || "RATE_LIMITED",
          error:    serverMsg || "AI usage limit reached right now.",
        };
      }

      return {
        ok:       false,
        fallback: true,
        status,
        code:     code || "AI_UNAVAILABLE",
        error:    serverMsg || "Gemini AI service is currently unavailable.",
      };
    }

    if (
      !data ||
      typeof data.description !== "string" ||
      typeof data.title !== "string" ||
      typeof data.category !== "string" ||
      (data.suggestedPriceMin !== null && !Number.isFinite(Number(data.suggestedPriceMin))) ||
      (data.suggestedPriceMax !== null && !Number.isFinite(Number(data.suggestedPriceMax)))
    ) {
      return {
        ok:       false,
        fallback: true,
        code:     "INVALID_AI_RESPONSE",
        error:    "Received an unexpected AI response format.",
      };
    }

    return { ok: true, data };
  } catch {
    return {
      ok:       false,
      fallback: true,
      code:     "AI_UNAVAILABLE",
      error:    "Could not reach the Gemini AI service.",
    };
  }
}

function _normalizeAiListing(raw) {
  if (!raw || typeof raw !== "object") return null;
  const imagePaths = Array.isArray(raw.imagePaths) ? raw.imagePaths : [];
  const imageUrls = Array.isArray(raw.imageUrls) && raw.imageUrls.length
    ? raw.imageUrls
    : _publicImageUrls(imagePaths);
  return {
    id: String(raw.id || ""),
    sellerId: String(raw.sellerId || ""),
    sellerName: raw.sellerName || "Campus Student",
    campus: raw.campus || "LPU Campus",
    title: raw.title || "CampusKart Listing",
    description: raw.description || "",
    category: raw.category || "Other",
    condition: raw.condition || "Good",
    pickupLocation: raw.pickupLocation || "Campus Pickup",
    price: Number(raw.price || 0),
    originalPrice: raw.originalPrice != null ? Number(raw.originalPrice) : null,
    imagePaths,
    imageUrls,
    image: imageUrls[0] || "",
    status: raw.status || "ACTIVE",
    createdAt: raw.createdAt || null,
    matchLabel: raw.matchLabel || "",
    reason: raw.reason || "",
  };
}

async function _readEdgeInvokeFailure(error, payload) {
  let body = (payload && typeof payload === "object") ? payload : null;
  let status = 0;

  if (error && error.context && typeof error.context.status === "number") {
    status = error.context.status;
  }
  if (!body && error && error.context && typeof error.context.clone === "function") {
    try {
      body = await error.context.clone().json();
    } catch (_) {
      body = null;
    }
  }

  const code = (body && typeof body.code === "string") ? body.code : "";
  const msg = (body && typeof body.error === "string")
    ? body.error
    : (error && error.message && !String(error.message).includes("non-2xx"))
      ? String(error.message)
      : "AI service is currently unavailable.";

  return {
    error: msg,
    code,
    status,
    authRequired: status === 401 || code === "UNAUTHORIZED" || code === "ACCOUNT_SUSPENDED",
    forbidden: status === 403 || code === "FORBIDDEN",
    validationError: status === 400 || code === "VALIDATION_ERROR" || code === "LISTING_CLOSED",
    quotaExceeded: status === 429 || code === "GEMINI_QUOTA_EXCEEDED" || code === "RATE_LIMIT_EXCEEDED",
    unavailable: status === 404 || status === 502 || status === 503 || status === 0,
  };
}

async function askShoppingAssistant({ query, campus = "", budgetMin = null, budgetMax = null } = {}) {
  const client = _client();
  if (!_isLive() || !client) {
    return { data: null, error: "Supabase connection is unavailable.", unavailable: true };
  }

  try {
    const { data: sessionData } = await client.auth.getSession();
    if (!sessionData?.session?.access_token) {
      return {
        data: null,
        error: "Log in to unlock Gemini AI shopping insights. Showing database comparison below.",
        authRequired: true,
      };
    }

    const cfg = window.APP_CONFIG || {};
    const fnName = cfg.SHOPPING_FUNCTION_NAME || "shopping-assistant";
    const { data, error } = await client.functions.invoke(fnName, {
      body: {
        query: String(query || "").trim(),
        campus: String(campus || "").trim(),
        budgetMin: budgetMin !== null && budgetMin !== "" ? Number(budgetMin) : null,
        budgetMax: budgetMax !== null && budgetMax !== "" ? Number(budgetMax) : null,
      },
    });

    if (error || (data && data.error)) {
      const fail = await _readEdgeInvokeFailure(error, data);
      return { data: null, ...fail };
    }

    const comparisonMap = {};
    if (Array.isArray(data?.comparisons)) {
      data.comparisons.forEach((entry) => {
        if (entry && entry.listingId && entry.note) {
          comparisonMap[String(entry.listingId)] = String(entry.note);
        }
      });
    }

    const cheapestRaw = data?.cheapest && data.cheapest.listing ? data.cheapest.listing : data?.cheapest;
    const bestValueRaw = data?.bestValue && data.bestValue.listing ? data.bestValue.listing : data?.bestValue;
    const matchesList = Array.isArray(data?.matches)
      ? data.matches.map((m) => {
          const item = _normalizeAiListing(m);
          if (item && comparisonMap[item.id] && !item.reason) {
            item.reason = comparisonMap[item.id];
          }
          return item;
        }).filter(Boolean)
      : [];

    const noMatches = matchesList.length === 0;
    const normalized = {
      source: data?.source || "gemini",
      model: data?.model || "",
      parsed: data?.extractedIntent || data?.parsed || {},
      noMatches,
      sameTopPick: Boolean(data?.sameAsCheapest ?? data?.sameTopPick),
      emptyMessage: noMatches
        ? (data?.summary || "No matching products are currently available on CampusKart.")
        : null,
      cheapest: _normalizeAiListing(cheapestRaw),
      cheapestReason: (data?.cheapest && data.cheapest.reason) || data?.cheapestReason || "",
      bestValue: _normalizeAiListing(bestValueRaw),
      bestValueReason: (data?.bestValue && data.bestValue.reason) || data?.bestValueReason || "",
      comparisonSummary: noMatches ? "" : (data?.summary || data?.comparisonSummary || ""),
      advice: data?.disclaimer || data?.advice || "",
      matches: matchesList,
      overBudgetAlternatives: Array.isArray(data?.overBudgetAlternatives)
        ? data.overBudgetAlternatives.map(_normalizeAiListing).filter(Boolean)
        : [],
    };
    return { data: normalized, error: null };
  } catch (err) {
    console.warn("askShoppingAssistant fallback:", err?.message || err);
    return {
      data: null,
      error: "Could not reach Gemini Shopping Assistant right now.",
      unavailable: true,
    };
  }
}

async function askChatAssistant({ conversationId, action, draft = "" } = {}) {
  const client = _client();
  if (!_isLive() || !client) {
    return { data: null, error: "Supabase connection is unavailable.", unavailable: true };
  }

  try {
    const { data: sessionData } = await client.auth.getSession();
    if (!sessionData?.session?.access_token) {
      return {
        data: null,
        error: "Please log in to use the AI Chat Assistant.",
        authRequired: true,
      };
    }

    const cfg = window.APP_CONFIG || {};
    const fnName = cfg.CHAT_FUNCTION_NAME || "chat-assistant";
    const { data, error } = await client.functions.invoke(fnName, {
      body: {
        conversationId: String(conversationId || "").trim(),
        action: String(action || "suggest_reply").trim(),
        draft: String(draft || "").trim(),
      },
    });

    if (error || (data && data.error)) {
      const fail = await _readEdgeInvokeFailure(error, data);
      return { data: null, ...fail };
    }

    return {
      data: {
        action: data?.action || action,
        callerRole: data?.callerRole || "buyer",
        listingStatus: data?.listingStatus || "ACTIVE",
        suggestions: Array.isArray(data?.suggestions) ? data.suggestions : [],
        summary: data?.summary || null,
        safetyHints: Array.isArray(data?.safetyHints) ? data.safetyHints : [],
        disclaimer: data?.disclaimer || "AI suggestions only — review before sending.",
        model: data?.model || "",
        source: data?.source || "gemini",
      },
      error: null,
    };
  } catch (err) {
    console.warn("askChatAssistant error:", err?.message || err);
    return {
      data: null,
      error: "AI Chat Assistant is temporarily unavailable. You can continue chatting normally.",
      unavailable: true,
    };
  }
}

window.API = {
  isLive: _isLive,
  getProducts,
  searchLiveProducts,
  getProduct,
  getMyListings,
  uploadListingImage,
  deleteStorageImages,
  createProduct,
  updateProductStatus,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  submitReport,
  updateMyProfile,
  canCallSeller,
  getSellerContact,
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
  markConversationRead,
  subscribeToChatRealtime,
  generateListingAi,
  askShoppingAssistant,
  askChatAssistant,
};
