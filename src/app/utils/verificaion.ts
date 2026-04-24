import * as jose from 'jose';

import type {JWTClaims} from "../../common/utils/user-token.js";
import readKeys from "../../common/utils/cert.js";

export async function generateAccessToken(payload: JWTClaims) {
    const {privateKey, publicKey} = await readKeys();

    const jwt = await new jose.SignJWT(payload)
        .setProtectedHeader({alg: 'RS256'})
        .setIssuedAt()
        .setIssuer('urn:example:issuer')
        .setAudience('urn:example:audience')
        .setExpirationTime('15m')
        .sign(privateKey)

    return jwt
}

export async function generateRefreshToken(payload: { id: string, email: string }) {
    const {privateKey} = await readKeys();
    return await new jose.SignJWT(payload)
        .setProtectedHeader({alg: 'RS256'})
        .setIssuedAt()
        .setIssuer('urn:example:issuer')
        .setAudience('urn:example:audience')
        .setExpirationTime('12h')
        .sign(privateKey)
}

