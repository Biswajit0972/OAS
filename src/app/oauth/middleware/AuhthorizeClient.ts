import type {NextFunction, Request, Response} from "express";
import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";
import bcrypt from "bcrypt";

import type {IToken} from "../types/type.js";

export function validateTokenClient() {
    return async (req: Request, res: Response, next: NextFunction) => {
        const {client_id, client_secret, redirect_uri} = req.body as IToken;

        const project = await Project.findOne({clientId: client_id})
            .select('clientSecret redirectUrl');


        if (!project || !(await bcrypt.compare(client_secret, project.clientSecret))) {
            throw ApiError.Unauthorized("client is not authorized");
        }

        if (project.redirectUrl !== redirect_uri) {
            throw ApiError.BadRequest("invalid_grant");
        }

        req.pId = project._id.toString();
        next();
    };
}