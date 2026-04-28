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
oAuthRouter.get('/token', validateClient(),validateSecret(), validateUser.validateMyUserViaRefreshToken.bind(validateUser), OAuth.regenerateToken);
// user_info
oAuthRouter.get('/userinfo', validateClient(), validateSecret(), validateUser.validateMyUser.bind(validateUser), OAuth.userInfo)
export default oAuthRouter;
