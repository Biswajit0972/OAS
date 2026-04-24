import type {Request, Response} from "express";

import ApiError from "../../../common/utils/ApiError.js";
import ApiResponse from "../../../common/utils/ApiResponse.js";
import {Organization} from "../../model/organization.schema.js";
import type {IOrg} from "../types/type.js";

export default class OrganizationController {
    static async createOrganization(req: Request, res: Response) {
        const userId = req.user;
        const {organizationName, slug, description=""} = req.body as IOrg;

        if (!userId) {
            throw ApiError.Unauthorized("User is not authenticated");
        }


        if (slug) {
            const organization = await Organization.findOne({slug});
            if (organization) return res.status(409).json(ApiResponse.Conflict("Slug already registered", {meta: {slug}}))
        }

        const existingOrganization = await Organization.findOne({
            $or: [{organizationName}, {slug}],
        });

        if (existingOrganization) {
            throw ApiError.Conflict("Organization already exists");
        }

        const organization = await Organization.create({organizationName, slug, owner: userId!, description});

        return res.status(201).json(
            ApiResponse.Created("Organization created successfully", organization)
        );
    }

    static async updateOrganization(req: Request, res: Response) {
        const userId = req.user;
        const {organizationId} = req.params;
        const {organizationName, description} = req.body;

        if (!userId) {
            throw ApiError.Unauthorized("User is not authenticated");
        }

        if (!organizationId) {
            throw ApiError.BadRequest("Organization id is required");
        }

        const updateData: Record<string, string> = {};

        if (organizationName) updateData.organizationName = organizationName;
        if (description) updateData.description = description;

        if (Object.keys(updateData).length === 0) {
            throw ApiError.BadRequest("No organization data provided");
        }

        const updatedOrganization = await Organization.findOneAndUpdate(
            {_id: organizationId, owner: userId},
            {$set: updateData},
            {new: true, runValidators: true}
        );

        if (!updatedOrganization) {
            throw ApiError.NotFound("Organization not found");
        }

        return res.status(200).json(
            ApiResponse.OK("Organization updated successfully", updatedOrganization)
        );
    }

    static async deleteOrganization(req: Request, res: Response) {
        const userId = req.user;
        const {organizationId} = req.params;

        if (!userId) {
            throw ApiError.Unauthorized("User is not authenticated");
        }

        if (!organizationId) {
            throw ApiError.BadRequest("Organization id is required");
        }

        const deletedOrganization = await Organization.findOneAndDelete({
            _id: organizationId,
            owner: userId,
        });

        if (!deletedOrganization) {
            throw ApiError.NotFound("Organization not found");
        }

        return res.status(200).json(
            ApiResponse.OK("Organization deleted successfully")
        );
    }

    static async getAllOrganizations(req: Request, res: Response) {
        const userId = req.user;

        if (!userId) {
            throw ApiError.Unauthorized("User is not authenticated");
        }

        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.max(Number(req.query.limit) || 10, 1);
        const skip = (page - 1) * limit;

        const total = await Organization.countDocuments({owner: userId});

        const organizations = await Organization.find({owner: userId})
            .skip(skip)
            .limit(limit);

        if (organizations.length === 0) {
            return res.status(200).json(
                ApiResponse.OK("You don't have any record in the database.", {
                    organizations,
                    pagination: {
                        page,
                        limit,
                        total,
                        totalPages: Math.ceil(total / limit),
                    },
                })
            );
        }

        return res.status(200).json(
            ApiResponse.OK("Organization fetched successfully", {
                organizations,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            })
        );
    }

    static async getOrganizationById(req: Request, res: Response) {
        const userId = req.user;

        if (!userId) {
            throw ApiError.Unauthorized("User is not authenticated");
        }

        const {id, name} = req.query as { id?: string, name?: string };

        if (!id && !name) throw ApiError.BadRequest("No valid parameters provided in the request");

        let organization;

        if (id) {
            organization = await Organization.findOne({_id: id, owner: userId});
        } else if (name) {
            organization = await Organization.findOne({organizationName: name, owner: userId});
        }

        if (!organization) throw ApiError.NotFound("Organization not found");

        return res.status(200).json(ApiResponse.OK("organization", organization))
    }
}
