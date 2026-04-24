import path from "node:path";
import type {Request, Response, NextFunction} from "express";
import * as jose from 'jose';

import readKeys from "../../../common/utils/cert.js";


export default class Authenticate {
    async validateMyUser(req: Request, res: Response, next: NextFunction) {
        const token = this.getTokenFromCookie('accessToken')(req, res);
        const {publicKey} = await readKeys();
        try {
            const verify = await jose.jwtVerify(token as string, publicKey) ;
            if (!verify.payload.sub) {
                throw new Error("Token subject is missing");
            }

            req.user = verify.payload.sub;
            next();
        } catch (e) {
              return res.status(303).clearCookie('accessToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).clearCookie('refreshToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).sendFile(path.resolve("public", "Authentication.html"));
        }
    }

    getTokenFromCookie(token: string) {
        return (req: Request, res: Response): string | unknown => {

            const cookies = req.cookies;
            if (!cookies || !cookies[token]) return res.status(303).clearCookie('accessToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).clearCookie('refreshToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/api'
            }).sendFile(path.resolve("public", "Authentication.html"));

            return cookies[token] as string;
        }
    }
}
