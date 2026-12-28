import {Router} from "express";

import AuthController from "../../controllers/AuthController.js";


const authPresentation:Router = Router();

authPresentation.get("/signin", AuthController.renderLoginPage);
authPresentation.get("/signup", AuthController.renderSignPage);

export default authPresentation;