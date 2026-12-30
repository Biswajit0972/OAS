import type {NextFunction, Request, Response} from "express";
import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";
import type {IAuthQuery} from "../types/type.js";

export default function validateClient() {
    return async (req: Request, res: Response, next: NextFunction) => {
        const {client_id, redirect_uri} = res.locals.query as IAuthQuery;

        const project = await Project.findOne({clientId: client_id}).select('clientId redirectUrl');

        if (!project  || project.redirectUrl !== redirect_uri) {
            throw ApiError.Unauthorized("client is not valid!")
        }

        req.pId = project._id.toString();
        next();
    }
}

