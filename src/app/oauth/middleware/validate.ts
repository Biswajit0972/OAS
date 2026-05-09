import type {NextFunction, Request, Response} from "express";
import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";

export default function validateClient() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.query.client_id) {
            throw ApiError.BadRequest("client id missing");
        }

        if (!req.query.redirect_uri) {
            throw ApiError.BadRequest("No Redirect URI provided");
        }

        const project = await Project.findOne({clientId: req.query.client_id as string}).select('clientId redirectUrl');

        const reqUri = req.query.redirect_uri as string;

        if (!project  || project.redirectUrl !== reqUri.trim()) {
            throw ApiError.BadRequest("Invalid query");
        }

        req.pId = project._id.toString();
        next()
    }
}

