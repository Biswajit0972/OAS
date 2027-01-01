import type {NextFunction, Request, Response} from "express";
import {Types} from  "mongoose";

import ApiError from "../../../common/utils/ApiError.js";
import {Organization} from "../../model/organization.schema.js";

export default function validateParams() {
  return async function (req:Request, res: Response, next:NextFunction){
      if(!req.params || !req.params.org) throw ApiError.NotFound("Organization required");

      if (!Types.ObjectId.isValid(req.params.org as string)) {
        throw ApiError.BadRequest("Invalid organization Id");
      }

      const organization = await Organization.findById(req.params.org);

      if (!organization) throw ApiError.NotFound("Organization not found");

      req.orgId = organization._id;
      next();
  }
}