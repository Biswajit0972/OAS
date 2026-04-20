export interface IResponse<T = unknown> {
    status: number;
    message: string;
    data?: T | undefined;
}

