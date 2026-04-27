import Authenticate from "../../auth/middleware/authenticate.js";
import type {Request, Response, NextFunction} from "express";
import readKeys from "../../../common/utils/cert.js";
import * as jose from "jose";

export default class ValidateUser extends Authenticate {
    async validateMyUser(req: Request, res: Response, next: NextFunction) {
        const {publicKey} = await readKeys();
        const token = this.getTokenFromCookie('accessToken')(req, res);
        try {

            const verify = await jose.jwtVerify(token as string, publicKey);
            if (!verify.payload.sub) {
                throw new Error("Token subject is missing");
            }

            req.user = verify.payload.sub;
            next();
        } catch (error) {
            const nextPath = encodeURIComponent(req.originalUrl);

            return res.status(302).clearCookie('accessToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).clearCookie('refreshToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).redirect(`${process.env.ISSUER}/api/auth/signin?next=${nextPath}`)
        }
    }

    // TODO: MAKE IT DYNAMIC NEXT VERSION
    async validateMyUserViaRefreshToken(req: Request, res: Response, next: NextFunction) {
        const {publicKey} = await readKeys();
        const token = this.getTokenFromCookie('refreshToken')(req, res);
        try {

            const verify = await jose.jwtVerify(token as string, publicKey);
            if (!verify.payload.sub) {
                throw new Error("Token subject is missing");
            }

            req.user = verify.payload.sub;
            next();
        } catch (error) {
            const nextPath = encodeURIComponent(req.originalUrl);

            return res.status(302).clearCookie('accessToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).clearCookie('refreshToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).redirect(`${process.env.ISSUER}/api/auth/signin?next=${nextPath}`)
        }
    }

}
