/**
 * CampusKart — S3 Service  (src/services/s3.js)
 * ================================================
 * Generates presigned URLs for secure image upload
 * and retrieval without exposing the bucket publicly.
 */

const { S3Client, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl }                  = require("@aws-sdk/s3-request-presigner");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { v4: uuidv4 }                    = require("uuid");

const s3 = new S3Client({
  region: process.env.AWS_REGION || "ap-south-1",
});

const BUCKET = process.env.S3_BUCKET;

/**
 * Generate a presigned PUT URL so the browser can upload
 * directly to S3 without routing the file through Lambda.
 *
 * @param {object} opts
 * @param {string} opts.fileName     - Original filename (sanitised before this call)
 * @param {string} opts.contentType  - e.g. "image/jpeg"
 * @param {string} opts.userId       - Authenticated user's ID (kept in the key path)
 * @param {number} [opts.expiresIn]  - Seconds until the URL expires (default: 300)
 * @returns {{ uploadUrl: string, objectKey: string }}
 */
async function generateUploadUrl({ fileName, contentType, userId, expiresIn = 300 }) {
  // Build a unique, non-guessable object key
  // Pattern: images/{userId}/{uuid}-{sanitisedFileName}
  const ext        = fileName.split(".").pop().toLowerCase();
  const objectKey  = `images/${userId}/${uuidv4()}-${Date.now()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket:      BUCKET,
    Key:         objectKey,
    ContentType: contentType,
    // Metadata stored with the object (not secret, but useful for audits)
    Metadata: {
      uploadedBy: userId,
      originalName: fileName,
    },
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn });
  return { uploadUrl, objectKey };
}

/**
 * Generate a presigned GET URL to display a private image.
 * Call this whenever you need to display a product image
 * that is stored in the private S3 bucket.
 *
 * @param {string} objectKey  - The S3 object key (stored in DynamoDB)
 * @param {number} [expiresIn] - Seconds (default: 3600 — 1 hour)
 * @returns {string} Presigned URL
 */
async function generateViewUrl(objectKey, expiresIn = 3600) {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: objectKey });
  return getSignedUrl(s3, command, { expiresIn });
}

/**
 * Generate presigned view URLs for an array of object keys.
 * Returns an array of URL strings in the same order.
 */
async function generateViewUrls(objectKeys = []) {
  if (objectKeys.length === 0) return [];
  return Promise.all(objectKeys.map(key => generateViewUrl(key)));
}

/**
 * Delete an image from S3 (called when a listing is removed).
 */
async function deleteImage(objectKey) {
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: objectKey }));
}

module.exports = { generateUploadUrl, generateViewUrl, generateViewUrls, deleteImage };
