import type { NextFunction, Request, Response } from "express";
import type {ZodObject} from "zod";
import ApiError from "../../common/utils/ApiError.js";


export type ValidationError = {
    field: string;
    message: string;
};

export default function validate(schema: ZodObject) {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            const errors: ValidationError[] = result.error.issues.map((issue) => ({
                field: issue.path.join(".") || "body",
                message: issue.message,
            }));

            return next(ApiError.UnprocessableEntity("Validation failed", errors.map((err) => `${err.field}: ${err.message}`)));
        }

        req.body = result.data;
        next();
    };
}