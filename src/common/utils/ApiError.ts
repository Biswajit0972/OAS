export default class ApiError extends Error {
    status: number;
    message: string;
    errors: string[] | undefined;

    constructor(status: number, message: string, errors: string[] | undefined) {
        super(message);
        this.errors = errors;
        this.status = status;
        this.message = message;
        Error.captureStackTrace(this, this.constructor);
    }

    // 🔹 400 - Bad Request (validation errors)
    static BadRequest(message = "Bad Request", errors?: string[]) {
        return new ApiError(400, message, errors);
    }

    // 🔹 401 - Unauthorized (not logged in / invalid token)
    static Unauthorized(message = "Unauthorized", errors?: string[]) {
        return new ApiError(401, message, errors);
    }

    // 🔹 403 - Forbidden (no permission)
    static Forbidden(message = "Forbidden", errors?: string[]) {
        return new ApiError(403, message, errors);
    }

    // 🔹 404 - Not Found (user, session, etc.)
    static NotFound(message = "Resource not found", errors?: string[]) {
        return new ApiError(404, message, errors);
    }

    // 🔹 409 - Conflict (duplicate email, username, etc.)
    static Conflict(message = "Conflict", errors?: string[]) {
        return new ApiError(409, message, errors);
    }

    // 🔹 422 - Unprocessable Entity (validation schema fail)
    static UnprocessableEntity(message = "Validation failed", errors?: string[]) {
        return new ApiError(422, message, errors);
    }

    // 🔹 429 - Too Many Requests (rate limiting)
    static TooManyRequests(message = "Too many requests", errors?: string[]) {
        return new ApiError(429, message, errors);
    }

    // 🔹 500 - Internal Server Error
    static Internal(message = "Internal Server Error", errors?: string[]) {
        return new ApiError(500, message, errors);
    }
}
