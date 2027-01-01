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

        const organization = await Organization.findOne({_id: orgId, owner: userId});

        if (!organization) {
            throw ApiError.NotFound("Organization not found");
        }

        const projectSalt = await bcrypt.genSalt(12);

        const {rawCredential: rawClientId, hashedCredential: hashedClientId} =
            await ProjectController.generateUniqueCredential("client", "clientId", projectSalt);
        const {rawCredential: rawClientSecret, hashedCredential: hashedClientSecret} =
            await ProjectController.generateUniqueCredential("secret", "clientSecret", projectSalt);

        const project = await Project.create({
            projectName,
            description,
            organization: organization._id,
            clientId: rawClientId,
            clientSecret: hashedClientSecret,
            domain,
            redirectUrl,
            salt: projectSalt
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

    static async getProjects(req: Request, res: Response) {
        const orgId = String(req.params.org);
        const organization = /^[a-f0-9]{24}$/i.test(orgId)
            && await Organization.exists({_id: orgId, owner: req.user!});

        if (!organization) {
            throw ApiError.NotFound("Organization not found");
        }

        const projects = await Project.find({organization: orgId})
            .select("projectName description domain redirectUrl clientId createdAt")
            .sort({createdAt: -1});

        return res.status(200).json(ApiResponse.OK("Projects fetched", {projects}));
    }

    private static generateCredential(prefix: "client" | "secret") {
        return `${prefix}_${crypto.randomBytes(32).toString("base64url")}`;
    }

    private static async generateUniqueCredential(
        prefix: "client" | "secret",
        field: "clientId" | "clientSecret",
        projectSalt: string
    ) {
        for (let attempt = 0; attempt < 5; attempt += 1) {
            const rawCredential = ProjectController.generateCredential(prefix);
            const hashedCredential = await bcrypt.hash(rawCredential, projectSalt);
            const existingProject = await Project.exists({[field]: hashedCredential});

            if (!existingProject) {
                return {rawCredential, hashedCredential};
            }
        }

        throw ApiError.Internal(`Unable to generate unique ${field}`);
    }
}
