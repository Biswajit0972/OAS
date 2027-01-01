import {Router} from 'express';
import Authenticate from "../../auth/middleware/authenticate.js";
import validate from "../../utils/validate.js";
import ProjectController from "../controller/ProjectController.js";
import validateParams from "../middleware/validateParams.js";
import {ProjectRegisterSchema} from "../types/type.js";

const pRouter:Router = Router();
const validator = new Authenticate();

// pRouter.get(':org/getProjects')
pRouter.post(
    '/:org/createproject',
    validator.validateMyUser().bind(validator),
    validate(ProjectRegisterSchema),
    validateParams(),
    ProjectController.createProject
)
pRouter.get('/:org/projects', validator.validateMyUser().bind(validator), ProjectController.getProjects)
// pRouter.patch(':org/updateProject/:id')
// pRouter.delete(':org/deleteProject/:id')

export default pRouter;
