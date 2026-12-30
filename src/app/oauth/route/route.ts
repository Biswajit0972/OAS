import {Router} from 'express';
import validateClient from "../middleware/validate.js";
import OAuth from "../controller/OAuth.js";
import validateSecret from "../middleware/validateSecrect.js";
import validateUserShortCode from "../middleware/validateUserShortCode.js";
import validate from "../../utils/validate.js";
import {authorizeQuerySchema} from "../types/type.js";
import ValidateUser from "../middleware/validateUser.js";

const oAuthRouter:Router = Router();
const validateUser = new ValidateUser();

// Authentication Route
oAuthRouter.get('/auth', validate(authorizeQuerySchema, "query"), validateClient(), validateUser.validateMyUser().bind(validateUser), OAuth.renderConsentPage);

oAuthRouter.get('/auth/decision', validateClient(), validateUser.validateMyUser().bind(validateUser), OAuth.handleConsentDecision);

// token Endpoint
oAuthRouter.post('/token', validateClient(), validateSecret(), validateUserShortCode(), OAuth.generateToken);
// user_info
oAuthRouter.get('/user_info', validateClient(), validateUser.validateMyUser().bind(validateUser), OAuth.userInfo);

export default oAuthRouter;
