import type {Request, Response, NextFunction} from "express";
import * as jose from 'jose';
import readKeys from "../../../common/utils/cert.js";
import {User} from "../../model/users.Schema.js";
import type {JOSEError} from "jose/errors";

export default class Authenticate {
    validateMyUser(tokenName?: string | "accessToken" | "refreshToken" | "auth") {
        return async (req: Request, res: Response, next: NextFunction) => {
            const token = this.getTokenFromCookie(tokenName ? tokenName : "accessToken")(req);

            if (!token) {
                return this.UnAuthorized(req, res);
            }

            const {publicKey} = await readKeys();

            let sub = undefined;

            try {
                const payload = await this.verify(token, publicKey, req, res)
                sub = payload.sub;
            } catch (err) {
                const e = err as JOSEError;
                console.table([{code: e.code}, {cause: e.message}])
                return this.UnAuthorized(req, res);
            }

            if (!sub) {
                return this.UnAuthorized(req, res);
            }

            if (!(await User.findById(sub))) {
                return this.UnAuthorized(req, res);
            }

            req.user = sub;
            next();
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

    protected UnAuthorized(req: Request, res: Response) {
        const nextPath = encodeURIComponent(req.originalUrl);

        return res.status(303).redirect(`/pre/signin?nextPath=${nextPath}`);
    }

    protected async verify (token: string,publicKey: CryptoKey, req?: Request, res?: Response) {
        const {payload} = await jose.jwtVerify(token as string, publicKey, {
            issuer: process.env.ISSUER!,
            audience:  process.env.ISSUER!,
        });
        return payload;
    }
}
