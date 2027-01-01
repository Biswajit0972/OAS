import type {NextFunction, Request, Response} from "express";
import ApiError from "../../common/utils/ApiError.js";

export default function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (error instanceof ApiError) {
        return res.status(error.status).json({
            error: {
                message: error.message,
                errors: error.errors,
            },
        });
    }

    if (error instanceof Error) {
        console.log(error)
        return res.status(500).json({
            error: {
                message: error.message,
            },
        });
    }

    return res.status(500).json({
        error: {
            message: "Something went wrong",
        },
    });
}