import {Router} from "express";
import Authenticate from "../../middleware/authenticate.js";
import {forgotPasswordShema, LoginSchema, registerSchema} from "../../types/types.js";
import AuthController from "../../controllers/AuthController.js";
import validate from "../../../utils/validate.js"

import {publicCors} from "../../../../common/utils/corsOptions.js";
import {forgotPasswordLimiter, loginLimiter, registerLimiter} from "../../../../common/utils/rateLimit.js";

const authRouter: Router = Router();
const validator = new Authenticate();

//! presentation route


//! api routes
authRouter.post("/o/register", registerLimiter, validate(registerSchema), AuthController.signup);
authRouter.post("/o/login", loginLimiter, validate(LoginSchema), AuthController.login);
authRouter.post("/forgot-password", forgotPasswordLimiter, validate(forgotPasswordShema, "body"), AuthController.forgotPassword);
authRouter.get("/.well-known/openid-configuration", publicCors, AuthController.openidConfig);
authRouter.get('/oauth2/v3/certs', publicCors, AuthController.renderPublicKey)

authRouter.patch("/users/:userId", validator.validateMyUser().bind(validator), AuthController.updateUserProfile);
authRouter.delete("/users", validator.validateMyUser().bind(validator), AuthController.deleteUserAccount);

authRouter.get('/userinfo', validator.validateMyUser().bind(validator), AuthController.getUserInfo)
// // private
// authRouter.get("/token")

export default authRouter;
