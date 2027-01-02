import type {Request, Response} from "express";
import Authenticate from "../../auth/middleware/authenticate.js";
import ApiError from "../../../common/utils/ApiError.js";
import * as jose from "jose";

export default class ValidateUser extends Authenticate {

    protected async verify (token: string,publicKey: CryptoKey, req?: Request, res?: Response) {
        const {payload} = await jose.jwtVerify(token as string, publicKey, {
            issuer: process.env.ISSUER!,
            audience: req?.pId ?? "",
        });
        return payload;
    }
}

export class ValidateUser2 extends Authenticate {
    // OAuth access tokens use the project id as audience, so don't require aud = ISSUER
    protected async verify(token: string, publicKey: CryptoKey) {
        const {payload} = await jose.jwtVerify(token, publicKey, {issuer: process.env.ISSUER!});
        return payload;
    }

    protected UnAuthorized(req: Request, res: Response): void {
        throw ApiError.Unauthorized("user token is not valid either expire")
    }
}