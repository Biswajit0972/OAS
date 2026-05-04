import type {Request, Response, NextFunction} from 'express';
import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";
import bcrypt from "bcrypt";

export default function validateSecret() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.query.client_secret) {
            throw ApiError.BadRequest("client secret missing");
        }

        const project = await Project.findById(req.pId!).select('clientSecret');

        if (!project) {
            throw ApiError.Unauthorized("client not missing");
        }

        // const hashedSecret = await bcrypt.hash(req.query.clientSecret as string, project.salt);

        const isValid = await bcrypt.compare(req.query.client_secret as string, project.clientSecret);

        if (!isValid) {
            throw ApiError.Unauthorized("client not valid");
        }

        next();
    }
}