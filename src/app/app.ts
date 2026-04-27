import path from "node:path";
import express, {type Application, urlencoded} from 'express';
import cookieParser from 'cookie-parser';
import notFound from "./utils/notFound.js";
import health from "./utils/health.js";
import errorHandler from "./utils/errorHandler.js";
import authRouter from "./auth/router/router.js";
import organizationRouter from "./organization/route.js";
import pRouter from "./project/router/route.js";
import Authenticate from "./auth/middleware/authenticate.js";
import oAuthRouter from "./oauth/route/route.js";

export default function createApp(): Application {
    const app = express();


    app.use(express.json());
    app.use(urlencoded({extended: true, limit: '16kb'}));
    app.use(cookieParser());
    app.use(express.static(path.resolve("public")));
    app.get('/healthCheck', health)
    app.use('/api/auth', authRouter);
    app.use('/api/organizations', organizationRouter);
    app.use('/api/org', pRouter);
    app.use('/api/o/oauth2/v1', oAuthRouter);
    app.use(notFound);
    app.use(errorHandler);

    return app;
}
