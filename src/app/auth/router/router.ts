import {Router} from "express";
import AuthController from "../controllers/AuthController.js";

import {LoginSchema, registerSchema} from "../types/types.js";
import Authenticate from "../middleware/authenticate.js";
import validate from "../../utils/validate.js";

const authRouter = Router();
const validator = new Authenticate();
authRouter.get("/signin", AuthController.renderLoginPage);
authRouter.get("/signup", AuthController.renderSignPage);
authRouter.post("/o/register", validate(registerSchema), AuthController.signup);
authRouter.post("/o/login", validate(LoginSchema), AuthController.login);
authRouter.post("/forgot-password", validator.validateMyUser.bind(validator), AuthController.forgotPassword);
authRouter.patch("/users/:userId", validator.validateMyUser.bind(validator), AuthController.updateUserProfile);
authRouter.delete("/users/:userId", validator.validateMyUser.bind(validator), AuthController.deleteUserAccount);
authRouter.get("/.well-known/openid-configuration", AuthController.openidConfig);

authRouter.get('/oauth2/v3/certs', AuthController.renderPublicKey)
authRouter.get('/userinfo', validator.validateMyUser.bind(validator), AuthController.getUserInfo)
// // private
// authRouter.get("/token")

export default authRouter;
