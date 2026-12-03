# CampusKart — API Documentation

Base URL: `https://{API_ID}.execute-api.ap-south-1.amazonaws.com/{stage}`

All responses follow this shape:
```json
{
  "success": true,
  "message": "Human-readable message",
  "data":    { ... }
}
```

Errors:
```json
{
  "success": false,
  "message": "Friendly error message"
}
```

Authentication is passed as a Bearer token in the Authorization header:
```
Authorization: Bearer {cognitoIdToken}
```

---

## Products

### GET /products
List active listings. All parameters are optional.

| Query Parameter | Type   | Description |
|---|---|---|
| category        | string | Filter by category (Books, Electronics, etc.) |
| condition       | string | Filter by condition (New, Like New, Good, Used) |
| pickupLocation  | string | Filter by campus pickup location |
| minPrice        | number | Minimum price in INR |
| maxPrice        | number | Maximum price in INR |
| search          | string | Keyword search in title/description |
| sort            | string | newest \| price-asc \| price-desc \| condition |
| pageSize        | number | Items per page (max 50, default 20) |
| lastKey         | string | Pagination cursor from previous response |

**Auth:** Not required (public endpoint)

**Example response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "listingId":      "uuid",
        "sellerId":       "user-uuid",
        "title":          "Engineering Maths Textbook",
        "category":       "Books",
        "condition":      "Good",
        "price":          250,
        "originalPrice":  850,
        "pickupLocation": "Library Block",
        "status":         "ACTIVE",
        "imageUrls":      ["https://s3-presigned-url..."],
        "createdAt":      "2026-01-01T12:00:00.000Z"
      }
    ],
    "total":   1,
    "lastKey": null
  }
}
```

---

### GET /products/{listingId}
Get a single listing by ID.

**Auth:** Not required

**Response:** Listing object + public seller profile

---

### POST /products
Create a new listing.

**Auth:** Required

**Request body:**
```json
{
  "title":          "Engineering Maths",
  "description":    "3rd edition, some pencil marks",
  "category":       "Books",
  "condition":      "Good",
  "pickupLocation": "Library Block",
  "price":          250,
  "originalPrice":  850,
  "imageKeys":      ["images/user-uuid/uuid-timestamp.jpg"]
}
```

**Notes:**
- `sellerId` is taken from the JWT — do NOT send it in the body
- `imageKeys` are S3 object keys obtained from POST /uploads/presigned
- Returns 400 if required fields are missing or invalid

---

### PUT /products/{listingId}
Update a listing. Only the owner can update it.

**Auth:** Required (must be the listing's seller)

**Request body:** Same fields as POST, all optional

---

### DELETE /products/{listingId}
Soft-delete a listing (sets status to REMOVED).

**Auth:** Required (must be the listing's seller)

---

### PATCH /products/{listingId}/status
Update a listing's status.

**Auth:** Required (must be the listing's seller)

**Request body:**
```json
{ "status": "RESERVED" }
```

Allowed values: `ACTIVE`, `RESERVED`, `SOLD`
(Cannot un-REMOVE a listing)

---

## Image Upload

### POST /uploads/presigned
Request a presigned S3 URL for direct image upload.

**Auth:** Required

**Request body:**
```json
{
  "fileName":      "photo.jpg",
  "contentType":   "image/jpeg",
  "fileSizeBytes": 1048576
}
```

**Allowed contentType values:** `image/jpeg`, `image/png`, `image/webp`
**Max fileSizeBytes:** 5,242,880 (5 MB)

**Response:**
```json
{
  "data": {
    "uploadUrl": "https://s3.amazonaws.com/...?X-Amz-Signature=...",
    "objectKey": "images/user-uuid/uuid-timestamp.jpg"
  }
}
```

**Upload flow:**
1. Call POST /uploads/presigned to get `uploadUrl` and `objectKey`
2. PUT the file directly to `uploadUrl` from the browser:
   ```js
   await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } })
   ```
3. Store `objectKey` in your listing creation request (POST /products → imageKeys array)

---

## Wishlist

All wishlist routes require authentication.

### GET /wishlist
Fetch the current user's wishlist.

**Response:**
```json
{
  "data": {
    "items": [ { /* listing object with imageUrls */ } ],
    "total": 3
  }
}
```

---

### POST /wishlist/{listingId}
Add a listing. Returns 409 if already in wishlist.

---

### DELETE /wishlist/{listingId}
Remove a listing.

---

## Reports

### POST /reports
Submit a report.

**Auth:** Required

**Request body:**
```json
{
  "listingId":   "listing-uuid",
  "reason":      "misleading",
  "description": "Optional explanation"
}
```

**Allowed reasons:** `misleading`, `suspicious`, `price`, `inappropriate`, `other`

---

### GET /admin/reports
Get reports by status. Admin only.

**Auth:** Required (must be in Cognito "admins" group)

| Query Parameter | Description |
|---|---|
| status   | PENDING \| REVIEWED \| RESOLVED \| REJECTED (default: PENDING) |
| pageSize | default 50 |

---

### PATCH /admin/reports/{reportId}
Update a report's status. Admin only.

**Auth:** Required (admin)

**Request body:**
```json
{ "status": "RESOLVED" }
```

---

## Users

### GET /users/me
Fetch the authenticated user's own profile.

**Auth:** Required

**Response:**
```json
{
  "data": {
    "userId":             "cognito-sub-uuid",
    "name":               "Rahul Sharma",
    "email":              "rahul@lpu.in",
    "college":            "Lovely Professional University (LPU)",
    "verificationStatus": "email-verified",
    "createdAt":          "2026-01-01T00:00:00.000Z"
  }
}
```

---

### PUT /users/me
Update profile.

**Auth:** Required

**Request body:**
```json
{ "name": "Rahul Sharma" }
```

Note: `university` and `email` cannot be changed through this endpoint.

---

### GET /users/{userId}/public
Get a seller's public profile. No auth required.

**Response:** Only public fields (no email).

---

## AI Assistant (optional — requires BEDROCK_ENABLED=true)

### POST /ai/generate-description
**Auth:** Required

**Request body:**
```json
{
  "title":     "Casio FX-991EX",
  "category":  "Electronics",
  "condition": "Like New"
}
```

**Response:**
```json
{
  "data": {
    "description": "Casio FX-991EX in like new condition...",
    "source":      "bedrock",
    "disclaimer":  "AI-generated. Please review before publishing."
  }
}
```

---

### POST /ai/suggest-price
**Auth:** Required

**Request body:**
```json
{
  "title":         "Casio FX-991EX",
  "category":      "Electronics",
  "condition":     "Like New",
  "originalPrice": 1200
}
```

**Response:**
```json
{
  "data": {
    "suggestedPrice":  840,
    "discountPercent": 30,
    "note":            "30% below original for like-new condition",
    "source":          "bedrock",
    "disclaimer":      "Estimate only. Actual value depends on demand."
  }
}
```

When BEDROCK_ENABLED is false the `source` field is `"rule-based"`.

---

## HTTP Status Codes Used

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Bad request / validation error |
| 401 | Unauthenticated |
| 403 | Forbidden (authenticated but not authorized) |
| 404 | Resource not found |
| 409 | Conflict (e.g. duplicate wishlist) |
| 500 | Internal server error |
