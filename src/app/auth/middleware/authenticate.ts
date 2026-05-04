import path from "node:path";
import type {Request, Response, NextFunction} from "express";
import * as jose from 'jose';

import readKeys from "../../../common/utils/cert.js";
import ApiError from "../../../common/utils/ApiError.js";

const authCookieOptions = {
    httpOnly: true,
    secure: process.env.ISSUER?.startsWith("https://") ?? false,
    sameSite: 'lax' as const,
    path: '/api'
};

export default class Authenticate {
    async validateMyUser(req: Request, res: Response, next: NextFunction) {
        const token = this.getTokenFromCookie('accessToken')(req);
        const {publicKey} = await readKeys();
        try {
            if (!token) {
                throw ApiError.BadRequest("AccessToken is missing")
            }

            const verify = await jose.jwtVerify(token as string, publicKey);

            if (!verify.payload.sub) {
               throw ApiError.BadRequest("Token subject is missing")
            }

            req.user = verify.payload.sub;
            next();
        } catch (e) {
            return res.status(303)
                .clearCookie('accessToken', authCookieOptions)
                .clearCookie('refreshToken', authCookieOptions)
                .sendFile(path.resolve("public", "Authentication.html"));
        }
    }

    getTokenFromCookie(token: string) {
        return (req: Request): string | undefined => {

            const cookieToken = req.cookies?.[token];
            if (typeof cookieToken === "string" && cookieToken.trim()) {
                return cookieToken;
            }

            const authHeader = req.headers.authorization;

            if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
                const bearerToken = authHeader.split(" ")[1];
                if (bearerToken && bearerToken.trim()) {
                    return bearerToken;
                }
            }


            return undefined;
        };
    }
}
