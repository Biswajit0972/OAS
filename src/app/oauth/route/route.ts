import {Router} from 'express';
import validateClient from "../middleware/validate.js";
import ValidateUser from "../../project/middleware/validateUser.js";
import OAuth from "../controller/OAuth.js";
import validateSecret from "../middleware/validateSecrect.js";
import validateUserShortCode from "../middleware/validateUserShortCode.js";
import validate from "../../utils/validate.js";
import {OAuthSchema} from "../../auth/types/types.js";

const oAuthRouter:Router = Router();
const validateUser = new ValidateUser();
// Authentication Route
oAuthRouter.get('/auth', validateClient(), validateUser.validateMyUser.bind(validateUser), OAuth.renderConsentPage);
oAuthRouter.get('/auth/decision', validateClient(), validateUser.validateMyUser.bind(validateUser), OAuth.handleConsentDecision);

// token Endpoint
oAuthRouter.post('/token', validateClient(), validateSecret(), validateUserShortCode(), OAuth.generateToken);
// user_info
oAuthRouter.get('/user_info', validateClient(), validateUser.validateUser.bind(validateUser), OAuth.userInfo);

export default oAuthRouter;
