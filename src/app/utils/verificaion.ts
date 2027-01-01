import * as jose from 'jose';

import type {JWTClaims} from "../../common/utils/user-token.js";
import readKeys from "../../common/utils/cert.js";

export async function generateToken(payload: JWTClaims, aud: string, exp: '15m' | '12h' | string) {
    const {privateKey, publicKey} = await readKeys();

    const jwt = await new jose.SignJWT(payload)
        .setProtectedHeader({alg: 'RS256'})
        .setIssuedAt()
        .setIssuer(process.env.ISSUER!)
        .setAudience(aud)
        .setExpirationTime(exp)
        .sign(privateKey)

    return jwt
}

