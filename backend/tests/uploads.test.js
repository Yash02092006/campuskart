/**
 * CampusKart — Upload Handler Tests
 */

const { S3Client } = require("@aws-sdk/client-s3");
const { mockClient } = require("aws-sdk-client-mock");

// Mock getSignedUrl (it's a standalone function, not a command)
jest.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: jest.fn().mockResolvedValue("https://s3.example.com/presigned"),
}));

const { getUploadUrlHandler } = require("../src/handlers/uploads");

process.env.S3_BUCKET       = "campuskart-images-test";
process.env.AWS_REGION      = "ap-south-1";
process.env.ALLOWED_ORIGIN  = "*";

function authEvent(body) {
  return {
    requestContext: { authorizer: { jwt: { claims: { sub: "user-123" } } } },
    body: JSON.stringify(body),
  };
}

describe("getUploadUrlHandler", () => {
  test("returns presigned URL for valid JPEG", async () => {
    const event = authEvent({
      fileName:      "photo.jpg",
      contentType:   "image/jpeg",
      fileSizeBytes: 1024 * 1024,  // 1 MB
    });
    const response = await getUploadUrlHandler(event);
    const body     = JSON.parse(response.body);
    expect(response.statusCode).toBe(200);
    expect(body.data.uploadUrl).toBeTruthy();
    expect(body.data.objectKey).toMatch(/^images\/user-123\//);
  });

  test("rejects unsupported file type", async () => {
    const event = authEvent({
      fileName:      "file.gif",
      contentType:   "image/gif",
      fileSizeBytes: 500000,
    });
    const response = await getUploadUrlHandler(event);
    expect(response.statusCode).toBe(400);
  });

  test("rejects file larger than 5 MB", async () => {
    const event = authEvent({
      fileName:      "big.jpg",
      contentType:   "image/jpeg",
      fileSizeBytes: 6 * 1024 * 1024,  // 6 MB
    });
    const response = await getUploadUrlHandler(event);
    expect(response.statusCode).toBe(400);
  });

  test("rejects unauthenticated request", async () => {
    const event = {
      requestContext: {},
      body: JSON.stringify({ fileName: "photo.jpg", contentType: "image/jpeg", fileSizeBytes: 1000 }),
    };
    const response = await getUploadUrlHandler(event);
    expect(response.statusCode).toBe(403);
  });
});
