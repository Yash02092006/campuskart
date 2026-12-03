/**
 * CampusKart — Wishlist Handler Tests
 */

const { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { S3Client } = require("@aws-sdk/client-s3");
const { mockClient } = require("aws-sdk-client-mock");
require("aws-sdk-client-mock-jest");

const { addToWishlistHandler, removeFromWishlistHandler, getWishlistHandler } =
  require("../src/handlers/wishlist");

process.env.WISHLISTS_TABLE = "campuskart-wishlists-test";
process.env.LISTINGS_TABLE  = "campuskart-listings-test";
process.env.S3_BUCKET       = "campuskart-images-test";
process.env.ALLOWED_ORIGIN  = "*";

const ddbMock = mockClient(DynamoDBDocumentClient);
const s3Mock  = mockClient(S3Client);

beforeEach(() => {
  ddbMock.reset();
  s3Mock.reset();
});

function authEvent(overrides = {}) {
  return {
    requestContext: {
      authorizer: { jwt: { claims: { sub: "user-123" } } },
    },
    pathParameters: {},
    body: null,
    ...overrides,
  };
}

const ACTIVE_LISTING = {
  listingId: "listing-abc",
  sellerId:  "user-456",
  title:     "Casio Calculator",
  status:    "ACTIVE",
  price:     650,
  imageKeys: [],
};

describe("addToWishlistHandler", () => {
  test("adds listing when it exists and is not already in wishlist", async () => {
    ddbMock.on(GetCommand, { Key: { listingId: "listing-abc" } }).resolves({ Item: ACTIVE_LISTING });
    ddbMock.on(GetCommand, { Key: { userId: "user-123", listingId: "listing-abc" } }).resolves({ Item: undefined });
    ddbMock.on(PutCommand).resolves({});

    const event    = authEvent({ pathParameters: { listingId: "listing-abc" } });
    const response = await addToWishlistHandler(event);
    expect(response.statusCode).toBe(201);
  });

  test("returns 409 when already in wishlist", async () => {
    ddbMock.on(GetCommand, { Key: { listingId: "listing-abc" } }).resolves({ Item: ACTIVE_LISTING });
    ddbMock.on(GetCommand, { Key: { userId: "user-123", listingId: "listing-abc" } }).resolves({
      Item: { userId: "user-123", listingId: "listing-abc", createdAt: "2026-01-01T00:00:00.000Z" },
    });

    const event    = authEvent({ pathParameters: { listingId: "listing-abc" } });
    const response = await addToWishlistHandler(event);
    expect(response.statusCode).toBe(409);
  });

  test("returns 404 when listing does not exist", async () => {
    ddbMock.on(GetCommand, { Key: { listingId: "no-exist" } }).resolves({ Item: undefined });

    const event    = authEvent({ pathParameters: { listingId: "no-exist" } });
    const response = await addToWishlistHandler(event);
    expect(response.statusCode).toBe(404);
  });

  test("returns 403 when unauthenticated", async () => {
    const event    = { requestContext: {}, pathParameters: { listingId: "listing-abc" } };
    const response = await addToWishlistHandler(event);
    expect(response.statusCode).toBe(403);
  });
});

describe("removeFromWishlistHandler", () => {
  test("removes listing from wishlist", async () => {
    ddbMock.on(DeleteCommand).resolves({});

    const event    = authEvent({ pathParameters: { listingId: "listing-abc" } });
    const response = await removeFromWishlistHandler(event);
    expect(response.statusCode).toBe(200);
  });
});
