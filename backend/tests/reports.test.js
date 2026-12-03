/**
 * CampusKart — Reports Handler Tests
 */

const { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { mockClient } = require("aws-sdk-client-mock");
require("aws-sdk-client-mock-jest");

const { submitReportHandler, getAdminReportsHandler, updateReportStatusHandler } =
  require("../src/handlers/reports");

process.env.REPORTS_TABLE  = "campuskart-reports-test";
process.env.LISTINGS_TABLE = "campuskart-listings-test";
process.env.ALLOWED_ORIGIN = "*";

const ddbMock = mockClient(DynamoDBDocumentClient);
beforeEach(() => ddbMock.reset());

function authEvent(claims, overrides = {}) {
  return {
    requestContext: { authorizer: { jwt: { claims } } },
    pathParameters: {},
    body: null,
    ...overrides,
  };
}

const studentClaims = { sub: "user-student", email: "s@lpu.in" };
const adminClaims   = { sub: "user-admin", email: "a@lpu.in", "cognito:groups": ["admins"] };

const ACTIVE_LISTING = {
  listingId: "listing-abc",
  sellerId:  "user-456",
  status:    "ACTIVE",
};

describe("submitReportHandler", () => {
  test("student can submit a valid report", async () => {
    ddbMock.on(GetCommand).resolves({ Item: ACTIVE_LISTING });
    ddbMock.on(PutCommand).resolves({});

    const event = authEvent(studentClaims, {
      body: JSON.stringify({
        listingId:   "listing-abc",
        reason:      "misleading",
        description: "The photo does not match the item.",
      }),
    });
    const response = await submitReportHandler(event);
    expect(response.statusCode).toBe(201);
  });

  test("rejects invalid reason", async () => {
    ddbMock.on(GetCommand).resolves({ Item: ACTIVE_LISTING });

    const event = authEvent(studentClaims, {
      body: JSON.stringify({ listingId: "listing-abc", reason: "invalid-reason" }),
    });
    const response = await submitReportHandler(event);
    expect(response.statusCode).toBe(400);
  });

  test("rejects unauthenticated request", async () => {
    const event = authEvent({}, {    // empty claims = no sub
      body: JSON.stringify({ listingId: "listing-abc", reason: "misleading" }),
    });
    const response = await submitReportHandler(event);
    expect(response.statusCode).toBe(403);
  });
});

describe("getAdminReportsHandler", () => {
  test("admin can fetch reports", async () => {
    ddbMock.on(QueryCommand).resolves({ Items: [], Count: 0 });

    const event    = authEvent(adminClaims, { queryStringParameters: { status: "PENDING" } });
    const response = await getAdminReportsHandler(event);
    expect(response.statusCode).toBe(200);
  });

  test("non-admin is rejected", async () => {
    const event    = authEvent(studentClaims, { queryStringParameters: {} });
    const response = await getAdminReportsHandler(event);
    expect(response.statusCode).toBe(403);
  });
});

describe("updateReportStatusHandler", () => {
  const SAMPLE_REPORT = { reportId: "r-abc", status: "PENDING" };

  test("admin can update report status", async () => {
    ddbMock.on(GetCommand).resolves({ Item: SAMPLE_REPORT });
    ddbMock.on(UpdateCommand).resolves({ Attributes: { ...SAMPLE_REPORT, status: "RESOLVED" } });

    const event = authEvent(adminClaims, {
      pathParameters: { reportId: "r-abc" },
      body: JSON.stringify({ status: "RESOLVED" }),
    });
    const response = await updateReportStatusHandler(event);
    expect(response.statusCode).toBe(200);
  });

  test("non-admin is rejected", async () => {
    const event = authEvent(studentClaims, {
      pathParameters: { reportId: "r-abc" },
      body: JSON.stringify({ status: "RESOLVED" }),
    });
    const response = await updateReportStatusHandler(event);
    expect(response.statusCode).toBe(403);
  });
});
