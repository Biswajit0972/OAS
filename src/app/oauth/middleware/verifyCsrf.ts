import type  {Request, Response, NextFunction} from "express";
import {isValidCsrfToken} from "../../../common/utils/csrf.js";
import ApiError from "../../../common/utils/ApiError.js";

export function verifyCsrf(req: Request, res: Response, next: NextFunction) {

    const cookie = req.cookies?.csrfToken;

    const sent = req.body?.csrf_token;

    if (!cookie || cookie !== sent || !isValidCsrfToken(cookie, String(req.user))) {
        throw ApiError.Forbidden("Invalid CSRF token");
    }

    next();
}