/**
 * CampusKart — Image Upload Handler  (src/handlers/uploads.js)
 * =============================================================
 * POST /uploads/presigned
 *
 * Flow:
 *  1. Browser asks Lambda for a presigned S3 PUT URL.
 *  2. Lambda validates the request (file type + size).
 *  3. Lambda generates a unique S3 object key.
 *  4. Browser uploads directly to S3 (no data through Lambda).
 *  5. Browser stores the objectKey and sends it in POST /products.
 */

const R               = require("../utils/responses");
const { handleError } = require("../utils/errors");
const { ForbiddenError } = require("../utils/errors");
const V               = require("../middleware/validation");
const S3              = require("../services/s3");

function getUserId(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.sub || null;
}

async function getUploadUrlHandler(event) {
  try {
    const userId = getUserId(event);
    if (!userId) throw new ForbiddenError("Authentication required.");

    // Validate type and size BEFORE generating the URL
    const { fileName, contentType, fileSizeBytes } = V.validateUploadRequest(event.body);

    const { uploadUrl, objectKey } = await S3.generateUploadUrl({
      fileName,
      contentType,
      userId,
    });

    return R.ok({
      uploadUrl,  // browser uses this to PUT the file directly to S3
      objectKey,  // browser stores this and sends it when creating the listing
    });
  } catch (err) {
    return handleError(err, R);
  }
}

module.exports = { getUploadUrlHandler };
