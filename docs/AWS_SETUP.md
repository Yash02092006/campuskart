# CampusKart — AWS Setup Guide (Step by Step)

This guide takes you from zero to a fully deployed serverless backend.
Follow every step in order. Each section explains what you are doing and why.

---

## Prerequisites — What you need before starting

### 1. An AWS Account
Create a free account at https://aws.amazon.com/free/
The free tier is enough for this hackathon prototype.

### 2. Node.js 22 or later
Download from https://nodejs.org/

Verify your installation:
```bash
node --version    # should print v22.x.x or later
npm --version     # should print 10.x.x or later
```

### 3. AWS CLI v2
Download from https://aws.amazon.com/cli/

After installing, verify:
```bash
aws --version    # should print aws-cli/2.x.x
```

### 4. AWS SAM CLI
Download from https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html

Verify:
```bash
sam --version    # should print SAM CLI, version 1.x.x
```

### 5. Docker (required for local testing only)
Download from https://www.docker.com/
Not needed for deployment — only for `sam local` commands.

---

## Step 1 — Configure AWS credentials

Run the following command and enter your AWS credentials:
```bash
aws configure
```

You will be asked for:
- **AWS Access Key ID** — found in AWS Console → IAM → Users → Security credentials
- **AWS Secret Access Key** — same place
- **Default region** — type `ap-south-1` (Mumbai — closest to Phagwara, Punjab)
- **Default output format** — type `json`

> **Security note:** Never share your Access Key ID or Secret Access Key.
> Never commit them to GitHub. These are like passwords to your AWS account.

Verify the configuration:
```bash
aws sts get-caller-identity
```
You should see your AWS account ID and user name.

---

## Step 2 — Install backend dependencies

```bash
# Navigate to the backend folder
cd "e:\aws hackathon\CampusKart\backend"

# Install all Node.js packages
npm install

# Also install the layer packages
cd src\layer\nodejs
npm install
cd ..\..\..
```

---

## Step 3 — Build the SAM project

SAM needs to compile and package the Lambda functions before deployment.

```bash
# From the backend folder
cd "e:\aws hackathon\CampusKart\backend"
sam build
```

You should see "Build Succeeded" at the end.

If you see errors about missing modules, run `npm install` again first.

---

## Step 4 — Deploy for the first time (guided)

The first deployment walks you through all the options interactively:

```bash
sam deploy --guided
```

You will be asked:
1. **Stack Name** — type `campuskart-dev`
2. **AWS Region** — type `ap-south-1`
3. **Parameter Stage** — type `dev`
4. **Parameter AllowedOrigin** — type `*` for now (change to your domain later)
5. **Confirm changes before deploy** — type `y`
6. **Allow SAM CLI IAM role creation** — type `y`
7. **Disable rollback** — type `n`
8. **Save arguments to configuration file** — type `y`

SAM will package and deploy everything. This takes about 3–5 minutes.

At the end you will see the **Outputs** section. Copy the values:
```
ApiEndpoint:          https://abc123.execute-api.ap-south-1.amazonaws.com/dev
UserPoolId:           ap-south-1_XXXXXXXXX
UserPoolClientId:     XXXXXXXXXXXXXXXXXXXXXXXXXX
ImagesBucketName:     campuskart-images-123456789-dev
Region:               ap-south-1
```

---

## Step 5 — Configure the frontend

Open `js/config.js` and replace the placeholder values:

```javascript
const CONFIG = {
  DEMO_MODE: false,   // ← Change this to false

  API_BASE_URL:          "https://abc123.execute-api.ap-south-1.amazonaws.com/dev",  // ← paste ApiEndpoint
  COGNITO_USER_POOL_ID:  "ap-south-1_XXXXXXXXX",   // ← paste UserPoolId
  COGNITO_CLIENT_ID:     "XXXXXXXXXXXXXXXXXXXXXXXXXX",  // ← paste UserPoolClientId
  COGNITO_REGION:        "ap-south-1",
  AWS_REGION:            "ap-south-1",
};
```

Save the file.

---

## Step 6 — Test the deployment

### Test the API directly (using curl or Postman)

Fetch the product list (public endpoint, no auth needed):
```bash
curl https://abc123.execute-api.ap-south-1.amazonaws.com/dev/products
```
You should get a JSON response with an empty items array (no products yet).

### Test registration in the browser

1. Open `index.html` in a browser.
2. The demo-mode banner should now be GONE.
3. Click the **Sign In** button in the navbar.
4. Click **Create Account**.
5. Enter your name, email, and a password (min 8 chars, 1 uppercase, 1 number).
6. Click **Create Account**.
7. Check your email for a 6-digit verification code.
8. Enter the code in the Verify Email form.
9. Click **Sign In** and log in with your email and password.

You should see your initials appear in the navbar.

### Test creating a listing

1. Click **Sell** in the navbar.
2. Fill in the form.
3. Upload a product image.
4. Click **Publish Listing**.
5. You should be redirected to Explore where your listing appears.

---

## Step 7 — View CloudWatch Logs

Lambda functions automatically write logs to CloudWatch.

**In the AWS Console:**
1. Go to **CloudWatch → Log groups**
2. Find groups named like `/aws/lambda/campuskart-get-products-dev`
3. Click a log group to see recent invocations
4. Click a log stream to see individual request logs

**Using the AWS CLI:**
```bash
# See the last 10 minutes of logs for the get-products function
aws logs tail /aws/lambda/campuskart-get-products-dev --since 10m --follow
```

---

## Step 8 — Add yourself as an admin

Admins can access the report moderation endpoints.

```bash
# Replace YOUR_USERNAME with your Cognito email/username
# Replace YOUR_USER_POOL_ID with your User Pool ID from Step 4
aws cognito-idp admin-add-user-to-group \
  --user-pool-id ap-south-1_XXXXXXXXX \
  --username "your-email@example.com" \
  --group-name admins \
  --region ap-south-1
```

---

## Step 9 — Enable the AI Assistant (optional)

This requires requesting access to Amazon Bedrock in the same region.

1. In AWS Console → Amazon Bedrock → Model access
2. Request access to "Amazon Titan Text Express"
3. Wait for approval (usually a few minutes)

Then update the AI Lambda environment variable:
```bash
aws lambda update-function-configuration \
  --function-name campuskart-ai-dev \
  --environment "Variables={BEDROCK_ENABLED=true,LISTINGS_TABLE=campuskart-listings-dev,WISHLISTS_TABLE=campuskart-wishlists-dev,REPORTS_TABLE=campuskart-reports-dev,USERS_TABLE=campuskart-users-dev,S3_BUCKET=campuskart-images-123456789-dev,COGNITO_USER_POOL_ID=ap-south-1_XXXXXXXXX,ALLOWED_ORIGIN=*,BEDROCK_MODEL_ID=amazon.titan-text-express-v1,AWS_NODEJS_CONNECTION_REUSE_ENABLED=1}" \
  --region ap-south-1
```

Also set `BEDROCK_ENABLED: true` in `js/config.js`.

---

## Step 10 — Redeploy after changes

Whenever you change Lambda code:

```bash
cd "e:\aws hackathon\CampusKart\backend"
sam build
sam deploy --config-env dev
```

---

## Step 11 — Run backend tests

```bash
cd "e:\aws hackathon\CampusKart\backend"
npm test
```

This runs all tests with mocked AWS services — no real AWS calls.

---

## Step 12 — Run the backend locally (for development)

SAM can run Lambda functions locally on your machine (requires Docker):

```bash
# Start a local API on http://localhost:3001
sam local start-api --port 3001
```

Then set `API_BASE_URL: "http://localhost:3001"` in `js/config.js` for local testing.

For DynamoDB local, install it separately:
```bash
# Using Docker
docker run -p 8000:8000 amazon/dynamodb-local
```

---

## Step 13 — Clean up after the hackathon

**To avoid any ongoing AWS charges, delete all resources when you are done:**

```bash
# Delete the entire CloudFormation stack (removes everything)
aws cloudformation delete-stack \
  --stack-name campuskart-dev \
  --region ap-south-1
```

Additionally, delete the S3 bucket (must be empty first):
```bash
# Empty the bucket first
aws s3 rm s3://campuskart-images-123456789-dev --recursive

# Then delete the SAM deployment bucket
# (find its name in S3 console — it starts with "aws-sam-cli-managed-")
```

**Services used and their free tier / cost:**

| Service | Free Tier | Cost Risk |
|---|---|---|
| DynamoDB | 25 GB storage, 25 RCU/WCU (always free) | Very low |
| Lambda | 1M requests/month free | Very low |
| API Gateway | 1M requests/month free for 12 months | Very low |
| Cognito | 50,000 MAU free | Very low |
| S3 | 5 GB storage, 20K GET, 2K PUT free for 12 months | Very low |
| CloudWatch | 5 GB logs free for 12 months | Very low |
| Bedrock | No free tier — pay per token | Only if enabled |

For a hackathon with a few testers, this should cost less than $1 total.

---

## Troubleshooting

### "CORS error" in browser console
- Check that `AllowedOrigin` in `samconfig.toml` matches where you are serving the frontend.
- If testing from a local file (file://), set `AllowedOrigin=*` and redeploy.

### "Authentication required" on all API calls
- Check that `COGNITO_CLIENT_ID` and `COGNITO_USER_POOL_ID` in `js/config.js` match the SAM outputs.

### "Internal error" from Lambda
- Check CloudWatch Logs for the specific function that is failing.
- Look for missing environment variables — the most common cause.

### SAM build fails
- Run `npm install` in both `backend/` and `backend/src/layer/nodejs/`.
- Make sure Node.js 22 is installed.

### "No products found" after creating a listing
- The listing was created in a real DynamoDB table.
- The 14 sample products are still hardcoded in `script.js` (they do not exist in DynamoDB).
- In full production mode you would seed the sample data into DynamoDB with `aws dynamodb batch-write-item`.
