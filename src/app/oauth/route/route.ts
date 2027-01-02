import {Router} from 'express';
import validateClient from "../middleware/validate.js";
import OAuth from "../controller/OAuth.js";
import validateUserShortCode from "../middleware/validateUserShortCode.js";
import validate from "../../utils/validate.js";
import {authorizeQuerySchema, bodySchema, tokenSchema} from "../types/type.js";
import ValidateUser, {ValidateUser2} from "../middleware/validateUser.js";
import {validateTokenClient} from "../middleware/AuhthorizeClient.js";
import {verifyCsrf} from "../middleware/verifyCsrf.js";

import {publicCors} from "../../../common/utils/corsOptions.js";
import {tokenLimiter} from "../../../common/utils/rateLimit.js";

const oAuthRouter:Router = Router();
const validateUser = new ValidateUser();
const validateUser2 = new ValidateUser2();

// Authentication Route
oAuthRouter.get('/auth', validate(authorizeQuerySchema, "query"), validateClient(), validateUser.validateMyUser().bind(validateUser), OAuth.renderConsentPage);

oAuthRouter.post('/auth/decision', validate(authorizeQuerySchema, "body"), (req, res, next) => {
    res.locals.query = req.body; // validateClient and the controller read res.locals.query
    next();
}, validateClient(), validateUser.validateMyUser().bind(validateUser), verifyCsrf, OAuth.handleConsentDecision);

// token Endpoint
oAuthRouter.post('/token', tokenLimiter, validate(tokenSchema, "body"), validateTokenClient(),  validateUserShortCode(), OAuth.generateToken);
// user_info
oAuthRouter.options('/user_info', publicCors);
oAuthRouter.get('/user_info', publicCors, validateUser2.validateMyUser().bind(validateUser), OAuth.userInfo);

export default oAuthRouter;
