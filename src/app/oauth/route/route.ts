import {Router} from 'express';
import validateClient from "../middleware/validate.js";
import ValidateUser from "../../project/middleware/validateUser.js";
import OAuth from "../controller/OAuth.js";
import validateSecret from "../middleware/validateSecrect.js";

const oAuthRouter = Router();
const validateUser = new ValidateUser();
// Authentication Route
oAuthRouter.get('/auth', validateClient(), validateUser.validateMyUser.bind(validateUser), OAuth.renderConsentPage);
oAuthRouter.get('/auth/decision', validateClient(), validateUser.validateMyUser.bind(validateUser), OAuth.handleConsentDecision);

// token Endpoint
oAuthRouter.get('/token', validateClient(), validateUser.validateMyUserViaRefreshToken.bind(validateUser), validateSecret(), OAuth.regenerateToken);
// user_info
oAuthRouter.get('/userinfo', validateClient(), validateUser.validateMyUser.bind(validateUser), validateSecret(), OAuth.userInfo)
export default oAuthRouter;
