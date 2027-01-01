import {rateLimit} from "express-rate-limit";

function limiter(limit: number, minutes: number, skipSuccessfulRequests = false) {
    return rateLimit({
        windowMs: minutes * 60 * 1000,
        limit,
        skipSuccessfulRequests,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: {error: {message: "Too many requests. Try again later."}},
    });
}

export const loginLimiter = limiter(5, 15, true); // only failed attempts count
export const registerLimiter = limiter(5, 60);
export const forgotPasswordLimiter = limiter(3, 60);
export const tokenLimiter = limiter(30, 15);
