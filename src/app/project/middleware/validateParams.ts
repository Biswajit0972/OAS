import type {NextFunction, Request, Response} from "express";
import ApiError from "../../../common/utils/ApiError.js";
import {Organization} from "../../model/organization.schema.js";

export default function validateParams() {
  return async function (req:Request, res: Response, next:NextFunction){
      if(!req.params || !req.params.org) throw ApiError.NotFound("Organization required");

      const organization = await Organization.findById(req.params.org);

      if (!organization) throw ApiError.NotFound("Organization not found");

      req.orgId = organization._id;
      next();
  }
}