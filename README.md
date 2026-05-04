# My Own Auth Server

A TypeScript, Express, MongoDB authentication server for learning and building custom authentication flows. The project includes user registration/login, JWT token generation with RSA keys, organization and project management, OAuth/OIDC-style consent, token, user info, discovery, and JWKS endpoints.

This server is useful when you want to run your own local identity provider, test login flows in another app, or understand how authentication servers issue and validate tokens.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Basic Requirements](#basic-requirements)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [Available Scripts](#available-scripts)
- [Public Pages](#public-pages)
- [API Response Format](#api-response-format)
- [Authentication](#authentication)
- [API Documentation](#api-documentation)
- [Using This Server in Your Own Project](#using-this-server-in-your-own-project)
- [OAuth/OIDC Flow](#oauthoidc-flow)
- [Development Notes](#development-notes)
- [Troubleshooting](#troubleshooting)

## Features

- User signup and login.
- Password hashing with `bcrypt`.
- Access token and refresh token generation.
- RSA-signed JWTs using `jose`.
- Cookie and Bearer token authentication.
- Static login, signup, landing, and consent pages.
- Organization creation, listing, updating, deletion, and lookup.
- Project/client registration under an organization.
- Client ID and client secret generation.
- OAuth-style authorization and consent page.
- Token exchange endpoint.
- User info endpoint.
- OpenID Connect discovery endpoint.
- JWKS/public key endpoint.
- Centralized API response and error handling.
- MongoDB connection retry support.

## Tech Stack

- Node.js
- TypeScript
- Express 5
- MongoDB with Mongoose
- Zod validation
- bcrypt
- jose
- jsonwebtoken
- cookie-parser
- tsc-watch

## Basic Requirements

Install these before running the project:

- Node.js 20 or newer recommended.
- npm.
- MongoDB database, local or hosted.
- OpenSSL for RSA key generation.
- A shell that can run `sh ./generate-cert.sh`.

On Windows, use Git Bash, WSL, or another shell with `sh` and `openssl` available for the certificate generation script.

## Project Structure

```text
my-own-server/
├── cert/
│   ├── private.pem
│   └── public.pub
├── public/
│   ├── Authentication.html
│   ├── Signup.html
│   ├── consent.html
│   └── index.html
├── src/
│   ├── server.ts
│   ├── app/
│   │   ├── app.ts
│   │   ├── auth/
│   │   ├── model/
│   │   ├── oauth/
│   │   ├── organization/
│   │   ├── project/
│   │   └── utils/
│   ├── common/
│   │   ├── db/
│   │   └── utils/
│   └── types/
├── generate-cert.sh
├── package.json
└── tsconfig.json
```

Important files:

- `src/server.ts`: server entry point, connects MongoDB, starts HTTP server.
- `src/app/app.ts`: Express app configuration and route mounting.
- `src/app/auth`: signup, login, user profile, user info, OIDC discovery, JWKS.
- `src/app/oauth`: OAuth/OIDC-style auth, consent, token, user info flow.
- `src/app/organization`: organization APIs.
- `src/app/project`: project/client APIs.
- `src/app/model`: Mongoose schemas.
- `src/common/utils/cert.ts`: reads RSA private/public keys from `cert/`.
- `generate-cert.sh`: generates RSA key files.

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
mongo_URI=mongodb://127.0.0.1:27017/my-own-auth-server
token_secret=replace_with_a_long_random_secret
ISSUER=http://localhost:3000
```

Variable details:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Port for the HTTP server. Defaults to `3000`. |
| `mongo_URI` | Yes | MongoDB connection string. |
| `token_secret` | Currently unused | Present in `.env`; keep it for future token-secret based logic if needed. |
| `ISSUER` | Yes | Public base URL of the auth server, for example `http://localhost:3000`. |

Note: one code path currently references `process.env.issuer` with lowercase `issuer`, while the rest of the project uses uppercase `ISSUER`. Keep `ISSUER` as the documented variable, and update the code if you want all token claims to use the same environment variable consistently.

## Installation

Clone the repository and install dependencies:

```bash
git clone <your-repository-url>
cd my-own-server
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

If there is no `.env.example`, create `.env` manually using the example in [Environment Variables](#environment-variables).

Generate RSA keys:

```bash
sh ./generate-cert.sh
```

If keys already exist and you want to replace them:

```bash
sh ./generate-cert.sh --force
```

## Running the Project

Development mode:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

After starting the server, open:

```text
http://localhost:3000
```

Health check:

```text
GET http://localhost:3000/healthCheck
```

Expected response:

```json
{
  "health": true
}
```

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `npm run dev` | Watches TypeScript and runs `dist/server.js` after successful compile. |
| `prebuild` | automatic before `build` | Runs `sh ./generate-cert.sh`. |
| `build` | `npm run build` | Compiles TypeScript into `dist/`. |
| `start` | `npm start` | Runs the compiled server from `dist/server.js`. |

## Public Pages

| Page | URL | Description |
| --- | --- | --- |
| Landing page | `/` | Project landing page. |
| Sign in page | `/api/auth/signin` | Static login page. |
| Sign up page | `/api/auth/signup` | Static signup page. |
| Consent page | `/api/o/oauth2/v1/auth?...` | OAuth consent page after client and user validation. |

## API Response Format

Successful responses usually use this format:

```json
{
  "status": 200,
  "message": "Success message",
  "data": {}
}
```

Error responses use this format:

```json
{
  "error": {
    "message": "Error message",
    "errors": []
  }
}
```

## Authentication

Protected routes accept an access token in either:

1. Cookie named `accessToken`.
2. Authorization header:

```http
Authorization: Bearer <accessToken>
```

Login returns both tokens in JSON and also sets cookies:

- `accessToken`
- `refreshToken`

Cookie options:

- `httpOnly: true`
- `sameSite: lax`
- `path: /api`
- `secure: true` only when `ISSUER` starts with `https://`

## API Documentation

Base URL for local development:

```text
http://localhost:3000
```

### Auth Endpoints

#### Register User

```http
POST /api/auth/o/register
Content-Type: application/json
```

Body:

```json
{
  "firstName": "john",
  "lastName": "doe",
  "email": "john@example.com",
  "password": "Password@123"
}
```

Validation rules:

- `firstName`: 3 to 30 characters.
- `lastName`: 2 to 20 characters.
- `email`: valid email format.
- `password`: 8 to 20 characters, with uppercase, lowercase, number, and special character.

Example response:

```json
{
  "status": 201,
  "message": "Account created successfully",
  "data": {
    "id": "user_id",
    "firstName": "john",
    "lastName": "doe",
    "email": "john@example.com",
    "role": "user",
    "isVerified": false
  }
}
```

#### Login User

```http
POST /api/auth/o/login
Content-Type: application/json
```

Body:

```json
{
  "email": "john@example.com",
  "password": "Password@123"
}
```

Example response:

```json
{
  "status": 200,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  }
}
```

#### Get Current User Info

```http
GET /api/auth/userinfo
Authorization: Bearer <accessToken>
```

Returns the authenticated user without password, salt, refresh token, or verification fields.

#### Forgot Password

```http
POST /api/auth/forgot-password
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Body:

```json
{
  "email": "john@example.com"
}
```

Current behavior: returns a generic success message. Email sending/reset logic is marked as a TODO in the controller.

#### Update User Profile

```http
PATCH /api/auth/users/:userId
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Body:

```json
{
  "firstName": "john",
  "lastName": "smith"
}
```

Note: the controller uses the authenticated user from the token for the update.

#### Delete User Account

```http
DELETE /api/auth/users/:userId
Authorization: Bearer <accessToken>
```

Deletes the user account and clears auth cookies.

#### OpenID Configuration

```http
GET /api/auth/.well-known/openid-configuration
```

Returns discovery metadata such as:

- issuer
- authorization endpoint
- token endpoint
- user info endpoint
- JWKS URI
- supported scopes
- supported signing algorithms

#### JWKS/Public Key

```http
GET /api/auth/oauth2/v3/certs
```

Returns the public RSA key as a JWK. Client apps can use this to verify JWT signatures.

### Organization Endpoints

All organization endpoints require authentication.

#### Create Organization

```http
POST /api/organizations/org
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Body:

```json
{
  "organizationName": "acme organization",
  "slug": "acme-organization",
  "description": "Demo organization"
}
```

Validation rules:

- `organizationName`: 4 to 50 characters.
- `slug`: lowercase letters, numbers, and hyphen-separated words.
- `description`: optional.

#### List Organizations

```http
GET /api/organizations/org?page=1&limit=10
Authorization: Bearer <accessToken>
```

Returns organizations owned by the authenticated user with pagination.

#### Find Organization

Find by ID:

```http
GET /api/organizations/org/find?id=<organizationId>
Authorization: Bearer <accessToken>
```

Find by name:

```http
GET /api/organizations/org/find?name=acme%20organization
Authorization: Bearer <accessToken>
```

#### Update Organization

```http
PATCH /api/organizations/org/:organizationId
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Body:

```json
{
  "organizationName": "new organization name",
  "description": "Updated description"
}
```

#### Delete Organization

```http
DELETE /api/organizations/org/:organizationId
Authorization: Bearer <accessToken>
```

### Project Endpoints

Projects represent OAuth clients/applications. A project belongs to an organization.

#### Create Project

```http
POST /api/org/:org/createproject
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Path params:

- `org`: organization MongoDB ID.

Body:

```json
{
  "projectName": "demo app",
  "description": "Demo app using this auth server",
  "domain": "localhost:5173",
  "redirectUrl": "http://localhost:5173/auth/callback"
}
```

Validation rules:

- `projectName`: 3 to 30 characters.
- `description`: optional, max 100 characters.
- `domain`: string.
- `redirectUrl`: must be a valid HTTP or HTTPS URL, localhost allowed.

Example response includes one-time raw credentials:

```json
{
  "status": 201,
  "message": "Project created successfully",
  "data": {
    "project": {
      "id": "project_id",
      "projectName": "demo app",
      "description": "Demo app using this auth server",
      "organization": "organization_id",
      "domain": "localhost:5173",
      "redirectUrl": "http://localhost:5173/auth/callback"
    },
    "credentials": {
      "clientId": "client_xxx",
      "clientSecret": "secret_xxx"
    }
  }
}
```

Store the `clientSecret` safely. The server stores a hashed version and returns the raw value only when creating the project.

### OAuth/OIDC Endpoints

#### Authorization Page

```http
GET /api/o/oauth2/v1/auth?client_id=<clientId>&redirect_uri=<redirectUrl>&response_type=code&scope=openid%20profile%20email&state=<state>
```

Requirements:

- Valid `client_id`.
- `redirect_uri` must match the registered project redirect URL.
- User must be logged in.

If the user is not logged in, the server redirects to:

```text
/api/auth/signin?next=<original-request-url>
```

If validation succeeds, the server renders the consent page.

#### Consent Decision

```http
GET /api/o/oauth2/v1/auth/decision?client_id=<clientId>&redirect_uri=<redirectUrl>&response_type=code&scope=openid%20profile%20email&state=<state>&decision=approve
```

Decision values:

- `approve`: creates a short-lived code and redirects back to the client app.
- `deny`: returns a denial response.

On approval, the redirect looks like:

```text
<redirect_uri>?code=<userId>
```

The current implementation uses the user ID as the authorization code and stores a short expiry time on the user. Treat this as a learning implementation, not a production authorization-code design.

#### Token Exchange

```http
POST /api/o/oauth2/v1/token?client_id=<clientId>&client_secret=<clientSecret>&redirect_uri=<redirectUrl>&code=<code>
```

Requirements:

- Valid client ID.
- Valid redirect URI.
- Valid client secret.
- Non-expired code.

Example response:

```json
{
  "status": 200,
  "message": "Token regenerated successfully.",
  "data": {
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  }
}
```

#### OAuth User Info

```http
GET /api/o/oauth2/v1/user_info?client_id=<clientId>&redirect_uri=<redirectUrl>
Authorization: Bearer <accessToken>
```

Returns user profile information for a valid access token.

## Using This Server in Your Own Project

This section shows the normal flow for connecting another app to this auth server.

### 1. Start the auth server

```bash
npm run dev
```

Local issuer:

```text
http://localhost:3000
```

### 2. Register a user

Use the signup page:

```text
http://localhost:3000/api/auth/signup
```

Or call:

```http
POST http://localhost:3000/api/auth/o/register
```

### 3. Login and get an access token

Use the login page:

```text
http://localhost:3000/api/auth/signin
```

Or call:

```http
POST http://localhost:3000/api/auth/o/login
```

Save the returned `accessToken`.

### 4. Create an organization

```http
POST http://localhost:3000/api/organizations/org
Authorization: Bearer <accessToken>
```

### 5. Create a project/client

```http
POST http://localhost:3000/api/org/<organizationId>/createproject
Authorization: Bearer <accessToken>
```

Use your application's callback URL as `redirectUrl`.

For example, for a frontend running on Vite:

```json
{
  "projectName": "my frontend",
  "description": "Frontend app using local auth server",
  "domain": "localhost:5173",
  "redirectUrl": "http://localhost:5173/auth/callback"
}
```

Save the returned:

- `clientId`
- `clientSecret`

### 6. Redirect your user to the auth server

From your client app, redirect the browser to:

```text
http://localhost:3000/api/o/oauth2/v1/auth?client_id=<clientId>&redirect_uri=http://localhost:5173/auth/callback&response_type=code&scope=openid%20profile%20email&state=random_state_value
```

The user signs in, approves consent, and gets redirected back:

```text
http://localhost:5173/auth/callback?code=<code>
```

### 7. Exchange code for tokens

From your backend, exchange the code:

```http
POST http://localhost:3000/api/o/oauth2/v1/token?client_id=<clientId>&client_secret=<clientSecret>&redirect_uri=http://localhost:5173/auth/callback&code=<code>
```

Do this from a backend, not a public frontend, because `clientSecret` must stay private.

### 8. Call user info

```http
GET http://localhost:3000/api/o/oauth2/v1/user_info?client_id=<clientId>&redirect_uri=http://localhost:5173/auth/callback
Authorization: Bearer <accessToken>
```

### Example Frontend Redirect Code

```js
const authServer = "http://localhost:3000";
const clientId = "client_xxx";
const redirectUri = "http://localhost:5173/auth/callback";
const state = crypto.randomUUID();

const url = new URL(`${authServer}/api/o/oauth2/v1/auth`);
url.searchParams.set("client_id", clientId);
url.searchParams.set("redirect_uri", redirectUri);
url.searchParams.set("response_type", "code");
url.searchParams.set("scope", "openid profile email");
url.searchParams.set("state", state);

window.location.href = url.toString();
```

### Example Backend Token Exchange

```js
const authServer = "http://localhost:3000";

async function exchangeCodeForTokens(code) {
  const url = new URL(`${authServer}/api/o/oauth2/v1/token`);
  url.searchParams.set("client_id", process.env.AUTH_CLIENT_ID);
  url.searchParams.set("client_secret", process.env.AUTH_CLIENT_SECRET);
  url.searchParams.set("redirect_uri", "http://localhost:5173/auth/callback");
  url.searchParams.set("code", code);

  const response = await fetch(url, { method: "POST" });

  if (!response.ok) {
    throw new Error(`Token exchange failed: ${response.status}`);
  }

  return response.json();
}
```

### Example API Request With Bearer Token

```js
async function getUserInfo(accessToken) {
  const response = await fetch("http://localhost:3000/api/auth/userinfo", {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  return response.json();
}
```

## OAuth/OIDC Flow

```text
User App
  |
  | 1. Redirect user to /api/o/oauth2/v1/auth
  v
Auth Server
  |
  | 2. Validate client_id and redirect_uri
  | 3. Validate user login
  | 4. Render consent page
  v
User Approves
  |
  | 5. Redirect to app with code
  v
User App Callback
  |
  | 6. Backend sends code + client_secret to /token
  v
Auth Server
  |
  | 7. Return accessToken and refreshToken
  v
User App
  |
  | 8. Use accessToken for user info or protected APIs
```

Discovery URL:

```text
http://localhost:3000/api/auth/.well-known/openid-configuration
```

JWKS URL:

```text
http://localhost:3000/api/auth/oauth2/v3/certs
```

## Data Models

### User

Main fields:

- `firstName`
- `lastName`
- `email`
- `password`
- `isVerified`
- `verificationToken`
- `verificationTokenExpiry`
- `refreshToken`
- `salt`
- `role`

### Organization

Main fields:

- `organizationName`
- `slug`
- `description`
- `owner`

### Project

Main fields:

- `projectName`
- `description`
- `organization`
- `clientId`
- `clientSecret`
- `domain`
- `redirectUrl`
- `salt`

### Connection

The OAuth flow uses a connection model to link a user and project after consent.

## Development Notes

- Source files are in `src/`.
- Compiled output goes to `dist/`.
- This project uses ES modules with TypeScript `nodenext`.
- API validation uses Zod schemas.
- Passwords and client secrets are hashed with bcrypt.
- JWTs are signed with RSA private key from `cert/private.pem`.
- JWT verification uses public key from `cert/public.pub`.
- The current authorization-code implementation is for learning. For production, replace it with random one-time codes stored separately from users, strict expiry, replay protection, PKCE support, and refresh-token rotation.

## Troubleshooting

### `Database URI not found`

Check that `.env` exists and contains:

```env
mongo_URI=<your-mongodb-uri>
```

### `Database Connection failed`

Check:

- MongoDB is running.
- The URI is correct.
- Network access is allowed if using a hosted MongoDB service.
- Credentials are valid.

### `key files already exist`

The build script runs `generate-cert.sh`. If keys already exist, the script stops to avoid overwriting them.

Use this only when you intentionally want new keys:

```bash
sh ./generate-cert.sh --force
```

### `openssl not found`

Install OpenSSL or run the project in Git Bash/WSL where OpenSSL is available.

### Protected route returns login page

The token is missing or invalid. Send the token as:

```http
Authorization: Bearer <accessToken>
```

Or login through the browser so cookies are set.

### OAuth redirect fails

Check that the `redirect_uri` query parameter exactly matches the project's registered `redirectUrl`.

### Client secret validation fails

Use the raw `clientSecret` returned when creating the project. The server stores only the hashed secret.

## Security Reminder

This project is good for learning and local experimentation. Before production use, review and harden:

- Authorization code generation and storage.
- Token claims and issuer/audience values.
- Refresh token persistence and rotation.
- HTTPS-only cookies.
- CSRF protection for browser flows.
- Rate limiting.
- Email verification.
- Password reset implementation.
- Secret management.
- Logging and audit events.
- Input validation coverage.
