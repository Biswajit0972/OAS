import type {Request, Response, NextFunction} from 'express';
import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";

export default function validateSecret() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.query.client_secret) {
            throw ApiError.BadRequest("client id missing");
        }

        const project = await Project.findOne({clientSecret: req.query.client_secret as string}).select('clientSecret');


        if (!project || !project.clientSecret ) {
            throw ApiError.Unauthorized("client not missing");
        }

        next()
    }
}