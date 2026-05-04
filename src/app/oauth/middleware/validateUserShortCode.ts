import type {Request, Response, NextFunction} from 'express';
import ApiError from "../../../common/utils/ApiError.js";
import {User} from "../../model/users.Schema.js";

export default function validateUserShortCode() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.query.code) {
            throw ApiError.BadRequest('shortcode is missing');
        }

        const user = await User.findById(req.query.code);


        if (!user) {
            throw ApiError.Unauthorized('user not valid');
        }

        if (!user.verificationTokenExpiry ) {
            throw ApiError.Internal('expiry missing, please try again');
        }

        const checkExpiry = new Date().getTime() > new Date(user.verificationTokenExpiry).getTime();
        console.log(checkExpiry)

        if (checkExpiry) {
            throw ApiError.BadRequest('user code expired, regenerate the code again');
        }

        req.user = user._id.toString();
        next();
    }
}

