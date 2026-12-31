import {Router} from "express";

import Authenticate from "../auth/middleware/authenticate.js";
import OrganizationController from "./controller/OrganizationController.js";
import validate from "../utils/validate.js";
import {OrganisationFindSchema, OrganisationSchema} from "./types/type.js";

const organizationRouter:Router = Router();
const validator = new Authenticate();

organizationRouter.get(
    "/org",
    validator.validateMyUser().bind(validator),
    OrganizationController.getAllOrganizations
);
organizationRouter.get(
    "/org/find",
    validate(OrganisationFindSchema, "query"),
    validator.validateMyUser().bind(validator),
    OrganizationController.getOrganizationByIdOrName
);
organizationRouter.post(
    "/org",
    validator.validateMyUser().bind(validator),
    validate(OrganisationSchema),
    OrganizationController.createOrganization
);
organizationRouter.patch(
    "/org/:organizationId",
    validator.validateMyUser().bind(validator),
    OrganizationController.updateOrganization
);
organizationRouter.delete(
    "/org/:organizationId",
    validator.validateMyUser().bind(validator),
    OrganizationController.deleteOrganization
);

export default organizationRouter;
