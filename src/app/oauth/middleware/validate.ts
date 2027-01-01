import type {NextFunction, Request, Response} from "express";
import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";
import type { IAuthQuery} from "../types/type.js";

export default function validateClient() {
    return async (req: Request, res: Response, next: NextFunction) => {
        const {client_id, redirect_uri} = res.locals.query as IAuthQuery;
        // const {client_secret} = req.body as IAuthBody;

        const project = await Project.findOne({clientId: client_id}).select('clientId redirectUrl');
        console.log(project)

        if ( !project  ) {
            throw ApiError.NotFound("client does not exist");
        }

        // const clientHashed =  await bcrypt.hash(client_secret, project.salt);

        // const isVerified = await bcrypt.compare(clientHashed, project.clientSecret);

        // if (!isVerified) {
        //     throw ApiError.Unauthorized("client is not authorized");
        // }

        if (project.redirectUrl !== redirect_uri) {
            throw ApiError.Unauthorized("Redirected url not matched")
        }

        req.pId = project._id.toString();
        next();
    }
}

