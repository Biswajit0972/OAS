import crypto from "node:crypto";

function sign(userId: string, nonce: string) {
    const secret = process.env.CSRF_SECRET;

    if (!secret) throw new Error("CSRF_SECRET is missing");

    return crypto.createHmac("sha256", secret).update(`${userId}.${nonce}`).digest("base64url");
}

export function createCsrfToken(userId: string) {

    const nonce = crypto.randomBytes(32).toString("base64url");

    return `${nonce}.${sign(userId, nonce)}`;
}

export function isValidCsrfToken(token: string, userId: string) {
    const [nonce, signature] = token.split(".");

    if (!nonce || !signature) return false;

    const expected = Buffer.from(sign(userId, nonce));

    const actual = Buffer.from(signature);

    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}


