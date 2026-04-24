import type {Request, Response} from "express";
import crypto from "node:crypto";
import bcrypt from "bcrypt";

import ApiError from "../../../common/utils/ApiError.js";
import ApiResponse from "../../../common/utils/ApiResponse.js";
import {Organization} from "../../model/organization.schema.js";
import {Project} from "../../model/project.schema.js";
import {User} from "../../model/users.Schema.js";
import type {IProject} from "../types/type.js";

export default class ProjectController {
    static async createProject(req: Request, res: Response) {
        const orgId = req.orgId;
        const userId = req.user;
        const {projectName, description = "", domain, redirectUrl} = req.body as IProject;

        if (!userId) {
            throw ApiError.Unauthorized("User is not authenticated");
        }

        const user = await User.findById(userId).select("salt");

        if (!user) {
            throw ApiError.NotFound("User not found");
        }

        if (!user.salt) {
            throw ApiError.Internal("User salt is missing");
        }

        const organization = await Organization.findOne({_id: orgId, owner: userId});

        if (!organization) {
            throw ApiError.NotFound("Organization not found");
        }

        const {rawCredential: rawClientId, hashedCredential: hashedClientId} =
            await ProjectController.generateUniqueCredential("client", "clientId", user.salt);
        const {rawCredential: rawClientSecret, hashedCredential: hashedClientSecret} =
            await ProjectController.generateUniqueCredential("secret", "clientSecret", user.salt);

        const project = await Project.create({
            projectName,
            description,
            organization: organization._id,
            clientId: hashedClientId,
            clientSecret: hashedClientSecret,
            domain,
            redirectUrl,
        });

        return res.status(201).json(
            ApiResponse.Created("Project created successfully", {
                project: {
                    id: project._id,
                    projectName: project.projectName,
                    description: project.description,
                    organization: project.organization,
                    domain: project.domain,
                    redirectUrl: project.redirectUrl,
                    createdAt: project.createdAt,
                    updatedAt: project.updatedAt,
                },
                credentials: {
                    clientId: rawClientId,
                    clientSecret: rawClientSecret,
                },
            })
        );
    }

    private static generateCredential(prefix: "client" | "secret") {
        return `${prefix}_${crypto.randomBytes(32).toString("base64url")}`;
    }

    private static async generateUniqueCredential(
        prefix: "client" | "secret",
        field: "clientId" | "clientSecret",
        ownerSalt: string
    ) {
        for (let attempt = 0; attempt < 5; attempt += 1) {
            const rawCredential = ProjectController.generateCredential(prefix);
            const hashedCredential = await bcrypt.hash(rawCredential, ownerSalt);
            const existingProject = await Project.exists({[field]: hashedCredential});

            if (!existingProject) {
                return {rawCredential, hashedCredential};
            }
        }

        throw ApiError.Internal(`Unable to generate unique ${field}`);
    }
}
