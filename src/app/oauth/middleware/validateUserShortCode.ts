import crypto from "node:crypto";
import type {Request, Response, NextFunction} from 'express';
import ApiError from "../../../common/utils/ApiError.js";
import type { IToken} from "../types/type.js";
import {AuthCode} from "../../model/authCode.schema.js";


const sha256 = (value: string) =>
    crypto.createHash("sha256").update(value).digest("base64url");

export default function validateUserShortCode() {
    return async (req: Request, res: Response, next: NextFunction) => {

        const { client_id, code, redirect_uri, code_verifier } =
            req.body as IToken;

        const record = await AuthCode.findOneAndDelete({ codeHash: sha256(code) });

        if (
            !record ||
            record.expiresAt.getTime() < Date.now() ||
            record.clientId !== client_id ||
            record.redirectUri !== redirect_uri ||
            record.codeChallenge !== sha256(code_verifier)
        ) {
            throw ApiError.BadRequest("invalid_grant", []);
        }

        req.user = record.userId.toString();
        res.locals.scope = record.scope;
        res.locals.nonce = record.nonce;
        next();
    }
}

