import type {IResponse} from "./types.js";

export default class ApiResponse<T = unknown> implements IResponse<T> {
    status: number;
    message: string;
    data?: T | undefined;

    constructor(status: number, message: string, data?: T) {
        this.status = status;
        this.message = message;
        this.data = data;
    }

    static OK<T>(message: string, data?: T): IResponse<T> {
        return new ApiResponse<T>(200, message, data);
    }

    static Created<T>(message: string, data?: T): IResponse<T> {
        return new ApiResponse<T>(201, message, data);
    }

    static Conflict<T>(message: string, data?: T): IResponse<T> {
        return new ApiResponse<T>(409, message, data);
    }

}