/**
 * CampusKart — DynamoDB Service  (src/services/dynamodb.js)
 * ===========================================================
 * Low-level wrappers around the AWS SDK v3 DynamoDB Document
 * client.  All handlers import from here — no raw SDK calls
 * should appear in handler code.
 *
 * Table names are read from environment variables at runtime
 * so the same code works in both local SAM and deployed AWS.
 */

const { DynamoDBClient }        = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient,
        GetCommand,
        PutCommand,
        UpdateCommand,
        DeleteCommand,
        QueryCommand }          = require("@aws-sdk/lib-dynamodb");

// ── Create a single client instance (Lambda reuses this across warm invocations)
const ddbClient = new DynamoDBClient({
  // When running with `sam local` the endpoint is overridden via env var
  ...(process.env.AWS_SAM_LOCAL ? { endpoint: "http://host.docker.internal:8000" } : {}),
});

const docClient = DynamoDBDocumentClient.from(ddbClient, {
  marshallOptions: {
    removeUndefinedValues: true,   // Don't write null/undefined attrs to DynamoDB
    convertEmptyValues:    false,
  },
});

// ── Table name shortcuts
const Tables = {
  Users:     () => process.env.USERS_TABLE,
  Listings:  () => process.env.LISTINGS_TABLE,
  Wishlists: () => process.env.WISHLISTS_TABLE,
  Reports:   () => process.env.REPORTS_TABLE,
};

/* ─────────────────────────────────────────────────────
   GENERIC OPERATIONS
───────────────────────────────────────────────────── */

/**
 * Get a single item by its primary key.
 * Returns null if not found.
 */
async function getItem(tableName, key) {
  const result = await docClient.send(new GetCommand({
    TableName: tableName,
    Key:       key,
  }));
  return result.Item || null;
}

/**
 * Write (create or overwrite) an item.
 */
async function putItem(tableName, item) {
  await docClient.send(new PutCommand({
    TableName: tableName,
    Item:      item,
  }));
  return item;
}

/**
 * Conditionally create an item only if the key does NOT already exist.
 * Throws a ConditionalCheckFailedException if it already exists.
 */
async function putItemIfNotExists(tableName, item, hashKey) {
  await docClient.send(new PutCommand({
    TableName:           tableName,
    Item:                item,
    ConditionExpression: `attribute_not_exists(${hashKey})`,
  }));
  return item;
}

/**
 * Run a DynamoDB Query.
 * @param {object} params - Full DynamoDB Query parameters (without TableName)
 */
async function query(tableName, params) {
  const result = await docClient.send(new QueryCommand({
    TableName: tableName,
    ...params,
  }));
  return {
    items:       result.Items || [],
    lastKey:     result.LastEvaluatedKey || null,
    count:       result.Count || 0,
  };
}

/**
 * Delete an item by primary key.
 */
async function deleteItem(tableName, key) {
  await docClient.send(new DeleteCommand({
    TableName: tableName,
    Key:       key,
  }));
}

/**
 * Partial update — only the provided fields are changed.
 * Fields not in `updates` are left untouched.
 *
 * @param {string}  tableName
 * @param {object}  key        - Primary key object
 * @param {object}  updates    - Fields to update
 * @returns {object}           - The updated item (all attributes)
 */
async function updateItem(tableName, key, updates) {
  // Build expression dynamically from the updates object
  const expParts   = [];
  const expAttrNames  = {};
  const expAttrValues = {};

  Object.entries(updates).forEach(([field, value], i) => {
    const nameAlias  = `#f${i}`;
    const valueAlias = `:v${i}`;
    expParts.push(`${nameAlias} = ${valueAlias}`);
    expAttrNames[nameAlias]  = field;
    expAttrValues[valueAlias] = value;
  });

  if (expParts.length === 0) return null;

  const result = await docClient.send(new UpdateCommand({
    TableName:                 tableName,
    Key:                       key,
    UpdateExpression:          "SET " + expParts.join(", "),
    ExpressionAttributeNames:  expAttrNames,
    ExpressionAttributeValues: expAttrValues,
    ReturnValues:              "ALL_NEW",
  }));

  return result.Attributes;
}

/* ─────────────────────────────────────────────────────
   DOMAIN-SPECIFIC HELPERS
───────────────────────────────────────────────────── */

// ── Users ─────────────────────────────────────────────

async function getUserById(userId) {
  return getItem(Tables.Users(), { userId });
}

async function getUserByEmail(email) {
  const result = await query(Tables.Users(), {
    IndexName:                 "email-index",
    KeyConditionExpression:    "#email = :email",
    ExpressionAttributeNames:  { "#email": "email" },
    ExpressionAttributeValues: { ":email": email },
    Limit: 1,
  });
  return result.items[0] || null;
}

async function upsertUser(user) {
  return putItem(Tables.Users(), user);
}

async function updateUser(userId, updates) {
  return updateItem(Tables.Users(), { userId }, updates);
}

// ── Listings ──────────────────────────────────────────

async function getListingById(listingId) {
  return getItem(Tables.Listings(), { listingId });
}

/**
 * Query ACTIVE listings sorted by creation time (newest first).
 * Supports pagination via `lastKey` and category filtering.
 */
async function queryActiveListings({ category, lastKey, pageSize = 20 } = {}) {
  const params = {
    IndexName:                 category ? "category-createdAt-index" : "status-createdAt-index",
    KeyConditionExpression:    category
      ? "#pk = :pk"
      : "#status = :status",
    ExpressionAttributeNames:  category
      ? { "#pk": "category" }
      : { "#status": "status" },
    ExpressionAttributeValues: category
      ? { ":pk": category }
      : { ":status": "ACTIVE" },
    ScanIndexForward: false,       // newest first
    Limit:            pageSize,
    ...(lastKey ? { ExclusiveStartKey: lastKey } : {}),
  };

  // If querying by category, add a filter to show only ACTIVE
  if (category) {
    params.FilterExpression = "#status = :status";
    params.ExpressionAttributeNames["#status"] = "status";
    params.ExpressionAttributeValues[":status"] = "ACTIVE";
  }

  return query(Tables.Listings(), params);
}

/**
 * Query a specific seller's listings.
 */
async function querySellerListings(sellerId, { lastKey, pageSize = 20 } = {}) {
  return query(Tables.Listings(), {
    IndexName:                 "seller-createdAt-index",
    KeyConditionExpression:    "#sellerId = :sellerId",
    ExpressionAttributeNames:  { "#sellerId": "sellerId" },
    ExpressionAttributeValues: { ":sellerId": sellerId },
    ScanIndexForward: false,
    Limit:            pageSize,
    ...(lastKey ? { ExclusiveStartKey: lastKey } : {}),
  });
}

async function createListing(listing) {
  return putItem(Tables.Listings(), listing);
}

async function updateListing(listingId, updates) {
  return updateItem(Tables.Listings(), { listingId }, updates);
}

// ── Wishlists ─────────────────────────────────────────

async function getUserWishlist(userId, { lastKey, pageSize = 50 } = {}) {
  return query(Tables.Wishlists(), {
    KeyConditionExpression:    "#userId = :userId",
    ExpressionAttributeNames:  { "#userId": "userId" },
    ExpressionAttributeValues: { ":userId": userId },
    Limit:            pageSize,
    ...(lastKey ? { ExclusiveStartKey: lastKey } : {}),
  });
}

async function getWishlistItem(userId, listingId) {
  return getItem(Tables.Wishlists(), { userId, listingId });
}

async function addWishlistItem(userId, listingId) {
  return putItem(Tables.Wishlists(), {
    userId,
    listingId,
    createdAt: new Date().toISOString(),
  });
}

async function removeWishlistItem(userId, listingId) {
  return deleteItem(Tables.Wishlists(), { userId, listingId });
}

// ── Reports ───────────────────────────────────────────

async function getReportById(reportId) {
  return getItem(Tables.Reports(), { reportId });
}

async function createReport(report) {
  return putItem(Tables.Reports(), report);
}

async function queryReportsByStatus(status, { lastKey, pageSize = 50 } = {}) {
  return query(Tables.Reports(), {
    IndexName:                 "status-createdAt-index",
    KeyConditionExpression:    "#status = :status",
    ExpressionAttributeNames:  { "#status": "status" },
    ExpressionAttributeValues: { ":status": status },
    ScanIndexForward: false,
    Limit:            pageSize,
    ...(lastKey ? { ExclusiveStartKey: lastKey } : {}),
  });
}

async function queryReportsByListing(listingId) {
  return query(Tables.Reports(), {
    IndexName:                 "listingId-index",
    KeyConditionExpression:    "#listingId = :listingId",
    ExpressionAttributeNames:  { "#listingId": "listingId" },
    ExpressionAttributeValues: { ":listingId": listingId },
  });
}

async function updateReport(reportId, updates) {
  return updateItem(Tables.Reports(), { reportId }, updates);
}

module.exports = {
  // Generic
  getItem, putItem, putItemIfNotExists, query, deleteItem, updateItem,
  // Users
  getUserById, getUserByEmail, upsertUser, updateUser,
  // Listings
  getListingById, queryActiveListings, querySellerListings, createListing, updateListing,
  // Wishlists
  getUserWishlist, getWishlistItem, addWishlistItem, removeWishlistItem,
  // Reports
  getReportById, createReport, queryReportsByStatus, queryReportsByListing, updateReport,
};
