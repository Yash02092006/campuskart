/**
 * CampusKart — Products Handler Tests
 * =====================================
 * Uses aws-sdk-client-mock to mock DynamoDB and S3
 * so no real AWS calls are made.
 */

const { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { S3Client } = require("@aws-sdk/client-s3");
const { mockClient } = require("aws-sdk-client-mock");
require("aws-sdk-client-mock-jest");

const { getProductHandler, createProductHandler, updateProductHandler, deleteProductHandler } =
  require("../src/handlers/products");

// Set up environment variables required by handlers
process.env.LISTINGS_TABLE  = "campuskart-listings-test";
process.env.USERS_TABLE     = "campuskart-users-test";
process.env.S3_BUCKET       = "campuskart-images-test";
process.env.ALLOWED_ORIGIN  = "*";

// Create mocks
const ddbMock = mockClient(DynamoDBDocumentClient);
const s3Mock  = mockClient(S3Client);

// ── Helpers ──────────────────────────────────────────────────────

/** Build a fake API Gateway event for authenticated endpoints */
function authEvent(overrides = {}) {
  return {
    requestContext: {
      authorizer: {
        jwt: {
          claims: { sub: "user-123", email: "test@lpu.in", name: "Test User" },
        },
      },
    },
    pathParameters:        {},
    queryStringParameters: {},
    body:                  null,
    ...overrides,
  };
}

/** Build a fake API Gateway event for public endpoints */
function publicEvent(overrides = {}) {
  return {
    requestContext:        {},
    pathParameters:        {},
    queryStringParameters: {},
    body:                  null,
    ...overrides,
  };
}

const SAMPLE_LISTING = {
  listingId:      "listing-abc",
  sellerId:       "user-123",
  title:          "Engineering Maths",
  description:    "Good condition textbook",
  category:       "Books",
  condition:      "Good",
  pickupLocation: "Library Block",
  price:          250,
  originalPrice:  800,
  status:         "ACTIVE",
  imageKeys:      [],
  createdAt:      "2026-01-01T00:00:00.000Z",
  updatedAt:      "2026-01-01T00:00:00.000Z",
};

// ── Reset mocks before each test ─────────────────────────────────
beforeEach(() => {
  ddbMock.reset();
  s3Mock.reset();
});

/* ─────────────────────────────────────────────────────
   GET /products/{listingId}
───────────────────────────────────────────────────── */
describe("getProductHandler", () => {
  test("returns a listing when it exists", async () => {
    ddbMock.on(GetCommand).resolves({ Item: SAMPLE_LISTING });

    const event    = publicEvent({ pathParameters: { listingId: "listing-abc" } });
    const response = await getProductHandler(event);
    const body     = JSON.parse(response.body);

    expect(response.statusCode).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.listingId).toBe("listing-abc");
    expect(body.data.title).toBe("Engineering Maths");
  });

  test("returns 404 when listing is not found", async () => {
    ddbMock.on(GetCommand).resolves({ Item: undefined });

    const event    = publicEvent({ pathParameters: { listingId: "not-exists" } });
    const response = await getProductHandler(event);
    const body     = JSON.parse(response.body);

    expect(response.statusCode).toBe(404);
    expect(body.success).toBe(false);
  });

  test("returns 404 when listing is REMOVED", async () => {
    ddbMock.on(GetCommand).resolves({ Item: { ...SAMPLE_LISTING, status: "REMOVED" } });

    const event    = publicEvent({ pathParameters: { listingId: "listing-abc" } });
    const response = await getProductHandler(event);

    expect(response.statusCode).toBe(404);
  });

  test("returns 400 when listingId is missing", async () => {
    const event    = publicEvent({ pathParameters: {} });
    const response = await getProductHandler(event);
    expect(response.statusCode).toBe(400);
  });
});

/* ─────────────────────────────────────────────────────
   POST /products
───────────────────────────────────────────────────── */
describe("createProductHandler", () => {
  const validBody = JSON.stringify({
    title:          "HP Laptop Stand",
    description:    "Adjustable aluminium laptop stand, barely used.",
    category:       "Electronics",
    condition:      "Like New",
    pickupLocation: "Hostel",
    price:          350,
    originalPrice:  700,
    imageKeys:      [],
  });

  test("creates a listing for an authenticated user", async () => {
    ddbMock.on(PutCommand).resolves({});

    const event    = authEvent({ body: validBody });
    const response = await createProductHandler(event);
    const body     = JSON.parse(response.body);

    expect(response.statusCode).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.title).toBe("HP Laptop Stand");
    // SECURITY: sellerId must come from JWT, not from body
    expect(body.data.sellerId).toBe("user-123");
  });

  test("rejects unauthenticated request", async () => {
    const event    = publicEvent({ body: validBody }); // no JWT claims
    const response = await createProductHandler(event);
    expect(response.statusCode).toBe(403);
  });

  test("rejects invalid category", async () => {
    const badBody = JSON.stringify({ ...JSON.parse(validBody), category: "InvalidCat" });
    const event   = authEvent({ body: badBody });
    const response = await createProductHandler(event);
    expect(response.statusCode).toBe(400);
  });

  test("rejects negative price", async () => {
    const badBody = JSON.stringify({ ...JSON.parse(validBody), price: -50 });
    const event   = authEvent({ body: badBody });
    const response = await createProductHandler(event);
    expect(response.statusCode).toBe(400);
  });

  test("rejects empty title", async () => {
    const badBody = JSON.stringify({ ...JSON.parse(validBody), title: "" });
    const event   = authEvent({ body: badBody });
    const response = await createProductHandler(event);
    expect(response.statusCode).toBe(400);
  });

  test("rejects title longer than 80 characters", async () => {
    const badBody = JSON.stringify({ ...JSON.parse(validBody), title: "A".repeat(81) });
    const event   = authEvent({ body: badBody });
    const response = await createProductHandler(event);
    expect(response.statusCode).toBe(400);
  });
});

/* ─────────────────────────────────────────────────────
   PUT /products/{listingId}
───────────────────────────────────────────────────── */
describe("updateProductHandler", () => {
  test("allows owner to update", async () => {
    ddbMock.on(GetCommand).resolves({ Item: SAMPLE_LISTING });
    ddbMock.on(UpdateCommand).resolves({ Attributes: { ...SAMPLE_LISTING, price: 200 } });

    const event = authEvent({
      pathParameters: { listingId: "listing-abc" },
      body: JSON.stringify({ price: 200 }),
    });
    const response = await updateProductHandler(event);
    expect(response.statusCode).toBe(200);
  });

  test("forbids non-owner from updating", async () => {
    // Listing belongs to "user-456", but JWT is "user-123"
    ddbMock.on(GetCommand).resolves({ Item: { ...SAMPLE_LISTING, sellerId: "user-456" } });

    const event = authEvent({
      pathParameters: { listingId: "listing-abc" },
      body: JSON.stringify({ price: 200 }),
    });
    const response = await updateProductHandler(event);
    expect(response.statusCode).toBe(403);
  });
});

/* ─────────────────────────────────────────────────────
   DELETE /products/{listingId}
───────────────────────────────────────────────────── */
describe("deleteProductHandler", () => {
  test("soft-deletes the listing (sets status to REMOVED)", async () => {
    ddbMock.on(GetCommand).resolves({ Item: SAMPLE_LISTING });
    ddbMock.on(UpdateCommand).resolves({ Attributes: { ...SAMPLE_LISTING, status: "REMOVED" } });

    const event = authEvent({ pathParameters: { listingId: "listing-abc" } });
    const response = await deleteProductHandler(event);

    expect(response.statusCode).toBe(200);
    expect(ddbMock).toHaveReceivedCommandWith(UpdateCommand, {
      Key: { listingId: "listing-abc" },
    });
  });

  test("forbids non-owner from deleting", async () => {
    ddbMock.on(GetCommand).resolves({ Item: { ...SAMPLE_LISTING, sellerId: "user-456" } });

    const event    = authEvent({ pathParameters: { listingId: "listing-abc" } });
    const response = await deleteProductHandler(event);
    expect(response.statusCode).toBe(403);
  });
});
