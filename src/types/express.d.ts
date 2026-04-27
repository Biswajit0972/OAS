import {Types} from "mongoose";

declare global {
    namespace Express {
        interface Request {
            user?: string;
            orgId: Types.ObjectId;
            pId: string;
        }
    }
}

export {};
