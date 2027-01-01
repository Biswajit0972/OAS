import type {Request, Response} from "express";
import Authenticate from "../../auth/middleware/authenticate.js";
import ApiError from "../../../common/utils/ApiError.js";

export default class ValidateUser extends Authenticate {
    protected UnAuthorized(req: Request, res: Response): void {
        throw ApiError.Unauthorized("user token is not valid either expire")
    }
}