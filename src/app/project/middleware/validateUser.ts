import Authenticate from "../../auth/middleware/authenticate.js";
import type {Request, Response, NextFunction} from "express";
import readKeys from "../../../common/utils/cert.js";
import * as jose from "jose";
import ApiError from "../../../common/utils/ApiError.js";
import {JOSEError} from "jose/errors";
import {User} from "../../model/users.Schema.js";

const authCookieOptions = {
    httpOnly: true,
    secure: process.env.ISSUER?.startsWith("https://") ?? false,
    sameSite: 'lax' as const,
    path: '/api'
};

async function internalUse(publicKey: CryptoKey, token?: string) {
    if (!token) {
        throw new Error("Access token is missing");
    }

    const verify = await jose.jwtVerify(token as string, publicKey);


    if (!verify.payload.sub) {
        throw new Error("Token subject is missing");
    }

    const user = await User.findById(verify.payload.sub);

    if (!user) {
        throw ApiError.NotFound("User does not exist");
    }

    return user._id.toString();
}

export default class ValidateUser extends Authenticate {
    // validateMyUser() {
    //     return async (req: Request, res: Response, next: NextFunction) => {
    //         const {publicKey} = await readKeys();
    //
    //         const token = this.getTokenFromCookie('accessToken')(req);
    //         try {
    //             req.user = await internalUse(publicKey, token);
    //             next();
    //         } catch (error) {
    //             const nextPath = encodeURIComponent(req.originalUrl);
    //
    //             return res.status(302).clearCookie('accessToken', {
    //                 ...authCookieOptions
    //             }).clearCookie('refreshToken', {
    //                 ...authCookieOptions
    //             }).redirect(`${process.env.ISSUER}/api/auth/signin?next=${nextPath}`)
    //         }
    //     }
    // }

    // TODO: MAKE IT DYNAMIC NEXT VERSION
    async validateMyUserViaRefreshToken(req: Request, res: Response, next: NextFunction) {
        const {publicKey} = await readKeys();
        const token = this.getTokenFromCookie('refreshToken')(req);
        req.user = await internalUse(publicKey, token);
        next();
    }

    async validateUser(req: Request, res: Response, next: NextFunction) {
        const {publicKey} = await readKeys();

        const token = this.getTokenFromCookie('accessToken')(req);
        req.user = await internalUse(publicKey, token);
        next();
    }


}
