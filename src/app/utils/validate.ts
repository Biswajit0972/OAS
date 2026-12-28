import type { NextFunction, Request, Response } from "express";
import  {ZodType} from "zod";
import ApiError from "../../common/utils/ApiError.js";
import type {validationError} from "../../common/utils/ApiError.js";

export default function validate(schema: ZodType, field?: "body" | "query" | "params") {
    return (req: Request, res: Response, next: NextFunction) => {
        const {error, success, data} = schema.safeParse(req[field? field : "body"]);

        if (!success) {
            const errors: validationError[] = error.issues.map((issue) => ({
                field: issue.path.map(p => typeof p === "number" ? p : String(p)),
                message: issue.message,
                code: issue.code,
            }));

            throw ApiError.BadRequest("Invalidate Data", errors)
        }

        if (field === "query") {
            res.locals.query = data;
            return next();
        }

        req[field? field : "body"] = data;
        next();
    };
}