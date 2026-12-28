import type {Request, Response, NextFunction} from "express";
import * as jose from 'jose';
import readKeys from "../../../common/utils/cert.js";
import {User} from "../../model/users.Schema.js";

export default class Authenticate {
    validateMyUser(tokenName?: string | "accessToken" | "refreshToken" | "auth") {
        return async (req: Request, res: Response, next: NextFunction) => {
            const token = this.getTokenFromCookie(tokenName ? tokenName : "accessToken")(req);

            if (!token) {
                return this.UnAuthorized(req, res);
            }

            const {publicKey} = await readKeys();

            const {payload} = await jose.jwtVerify(token as string, publicKey);

            if (!payload.sub) {
                return this.UnAuthorized(req, res);
            }

            if (!(await User.findById(payload.sub))) {
                return this.UnAuthorized(req, res);
            }

            req.user = payload.sub;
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
        const nextPath = encodeURI(req.originalUrl);

        return res.status(303).redirect(`pre/signin?nextPath=${nextPath}`);
    }
}
