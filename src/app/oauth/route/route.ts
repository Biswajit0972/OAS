import {Router} from 'express';
import validateClient from "../middleware/validate.js";
import OAuth from "../controller/OAuth.js";
import validateUserShortCode from "../middleware/validateUserShortCode.js";
import validate from "../../utils/validate.js";
import {authorizeQuerySchema, bodySchema, tokenSchema} from "../types/type.js";
import ValidateUser from "../middleware/validateUser.js";

const oAuthRouter:Router = Router();
const validateUser = new ValidateUser();

// Authentication Route
oAuthRouter.get('/auth', validate(authorizeQuerySchema, "query"), validate(bodySchema, "body"), validateClient(), validateUser.validateMyUser().bind(validateUser), OAuth.renderConsentPage);

oAuthRouter.get('/auth/decision', validate(authorizeQuerySchema, "query"), validate(bodySchema, "body"), validateClient(), validateUser.validateMyUser().bind(validateUser), OAuth.handleConsentDecision);

// token Endpoint
oAuthRouter.post('/token', validate(tokenSchema, "body"), validateClient(),  validateUserShortCode(), OAuth.generateToken);
// user_info
oAuthRouter.get('/user_info', validate(authorizeQuerySchema, "query"),validate(bodySchema, "body"), validateClient(), validateUser.validateMyUser().bind(validateUser), OAuth.userInfo);

export default oAuthRouter;
