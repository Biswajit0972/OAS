# My Own Auth Server: developer guide

An authorization server for learning and projects, built with Node.js, TypeScript, Express 5 and MongoDB. It uses the authorization code flow with PKCE. It is not yet fully OpenID Connect compliant (see Known issues).

## Setup

You need Node.js (the Dockerfile uses 26), pnpm, MongoDB and OpenSSL.

```bash
pnpm install
sh ./generate-cert.sh      # writes cert/private.pem and cert/public.pub
pnpm run dev
```

Create `.env` first:

```env
PORT=3000
mongo_URI=mongodb://127.0.0.1:27017/auth-server
ISSUER=http://localhost:3000
CSRF_SECRET=output_of_openssl_rand_hex_32
```

| Variable | Notes |
|---|---|
| `mongo_URI` | Required |
| `ISSUER` | Required. Public base URL, without a trailing slash |
| `CSRF_SECRET` | Required for the consent page |
| `PORT` | Defaults to 3000 |
| `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` | Optional PEM values, used instead of the files in `cert/` |

Never commit `.env` or `cert/`.

## Production

```bash
pnpm run build   # also runs generate-cert.sh, which stops if keys already exist
pnpm start
```

- Use HTTPS and set `ISSUER` to the `https://` URL, so cookies are marked secure.
- Keep the same signing keys between deployments, or issued tokens stop working.
- Rate limits are stored in memory, per instance. Use a shared store if you run several instances.
- `app.ts` trusts the proxy only on Vercel. Behind another proxy, set `trust proxy` yourself.

## Structure

```text
src/server.ts            entry point
src/app/app.ts           middleware and route mounting
src/app/{auth,oauth,organization,project}/
src/app/model/           Mongoose schemas
src/common/              database, keys, CORS, rate limits
public/                  web pages and theme.css
```

## Endpoints

| Method and path | Purpose | Auth |
|---|---|---|
| `POST /api/auth/o/register` | Create account | None |
| `POST /api/auth/o/login` | Sign in | None |
| `POST /api/auth/forgot-password` | Placeholder, sends no email | None |
| `GET /api/auth/userinfo` | Current user | Token |
| `PATCH /api/auth/users/:userId`, `DELETE /api/auth/users` | Update or delete own account | Token |
| `GET /api/auth/.well-known/openid-configuration` | Discovery | None |
| `GET /api/auth/oauth2/v3/certs` | Public key | None |
| `GET, POST /api/organizations/org` | List or create organizations | Token |
| `GET /api/organizations/org/find` | Find by `id` or `name` | Token |
| `PATCH, DELETE /api/organizations/org/:organizationId` | Edit or delete | Token |
| `GET /api/org/:org/projects` | List projects | Token |
| `POST /api/org/:org/createproject` | Create project | Token |
| `GET /api/o/oauth2/v1/auth` | Consent page | Signed in |
| `POST /api/o/oauth2/v1/auth/decision` | Approve or deny | Signed in + CSRF |
| `POST /api/o/oauth2/v1/token` | Exchange code | Client secret |
| `GET /api/o/oauth2/v1/user_info` | User profile | Token |

"Token" means the `accessToken` cookie or `Authorization: Bearer <token>`.

## Connect an app

**1. Register** a project in the dashboard. Save the client ID and secret; the secret is shown only once. Use a lowercase redirect URL.

**2. Redirect** the user, keeping `codeVerifier` and `state` for later:

```js
import crypto from "node:crypto";

const codeVerifier = crypto.randomBytes(32).toString("base64url");
const state = crypto.randomBytes(16).toString("base64url");

const url = new URL("https://YOUR-DOMAIN/api/o/oauth2/v1/auth");
url.search = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "openid profile email",
    state,
    code_challenge: crypto.createHash("sha256").update(codeVerifier).digest("base64url"),
    code_challenge_method: "S256",
});
```

**3. Check** on your callback that `state` matches.

**4. Exchange** the code from your backend within 60 seconds:

```js
const response = await fetch("https://YOUR-DOMAIN/api/o/oauth2/v1/token", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
        grant_type: "authorization_code",
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        code,
        code_verifier: codeVerifier,
    }),
});
const {data} = await response.json(); // data.accessToken, data.refreshToken
```

**5. Fetch** the profile with `Authorization: Bearer <accessToken>` from `/api/o/oauth2/v1/user_info`.

## Rate limits

| Route | Limit per IP |
|---|---|
| Login | 5 failed attempts per 15 minutes |
| Register | 5 per hour |
| Forgot password | 3 per hour |
| Token | 30 per 15 minutes |

## Known issues

- No `id_token`, refresh endpoint or password reset.
- Discovery and JWKS responses are not in the standard format.