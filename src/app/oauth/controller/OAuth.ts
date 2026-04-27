import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type {Request, Response} from "express";

import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";
import {User} from "../../model/users.Schema.js";
import type {AuthorizationDecisionPayload} from "../types/type.js";
import ApiResponse from "../../../common/utils/ApiResponse.js";
import {Connection} from "../../model/connection.schema.js";
import {Types} from "mongoose";
import {generateAccessToken, generateRefreshToken} from "../../utils/verificaion.js";
import type {JWTClaims} from "../../../common/utils/user-token.js";

type ConsentViewData = {
    clientName: string;
    clientDomain: string;
    redirectUri: string;
    responseType: string;
    state: string;
    scope: string[];
    email: string;
    fullName: string;
    issuer: string;
};

export default class OAuth {
    static async renderConsentPage(req: Request, res: Response) {
        const clientId = String(req.query.client_id ?? "");
        const redirectUri = String(req.query.redirect_uri ?? "");
        const responseType = String(req.query.response_type ?? "code");
        const scope = String(req.query.scope ?? "openid profile email")
            .split(/\s+/)
            .map((entry) => entry.trim())
            .filter(Boolean);
        const state = String(req.query.state ?? "");

        const [project, user] = await Promise.all([
            Project.findOne({clientId}).select("projectName description domain redirectUrl"),
            User.findById(req.user).select("firstName lastName email")
        ]);

        if (!project) {
            throw ApiError.BadRequest("Unknown client");
        }

        if (project.redirectUrl !== redirectUri) {
            throw ApiError.BadRequest("Redirect URI does not match registered client");
        }

        if (!user) {
            throw ApiError.Unauthorized("User is not authenticated");
        }

        const consentTemplate = await fs.readFile(path.resolve("public", "consent.html"), "utf8");
        const fullName = `${user.firstName} ${user.lastName}`.trim();
        const consentData: ConsentViewData = {
            clientName: project.projectName,
            clientDomain: project.domain || new URL(project.redirectUrl).host,
            redirectUri,
            responseType,
            state,
            scope: scope.length ? scope : ["openid", "profile", "email"],
            email: user.email,
            fullName,
            issuer: process.env.ISSUER || ""
        };

        return res
            .status(200)
            .type("html")
            .send(
                consentTemplate.replace(
                    "__CONSENT_DATA__",
                    JSON.stringify(consentData).replace(/</g, "\\u003c")
                )
            );
    }

    static async handleConsentDecision(req: Request, res: Response) {
        const {client_id, redirect_uri, decision} = req.query as unknown as AuthorizationDecisionPayload;

        if (!decision) {
            throw ApiError.BadRequest("Unknown decision ID");
        }

        if (decision === 'deny') return res.status(200).json(ApiResponse.OK('User denie authentication request !'));

        const userId = req.user;

        const user = await User.findById({_id: userId});

        if (!user) {
            throw ApiError.BadRequest("Unknown user");
        }

        const authToken = crypto.randomBytes(16).toString("hex");
        const tokenLife = new Date(Date.now() + 60 * 1000);
        user.verificationToken = authToken;
        user.verificationTokenExpiry = tokenLife;

        await user.save({validateBeforeSave: false});


        const isUserRegisteredWithClient = await Connection.findOne({
            userId: new Types.ObjectId(user._id),
            projectId: new Types.ObjectId(req.pId!)
        });

        if (!isUserRegisteredWithClient) {
            await Connection.create({userId: user._id, projectId: new Types.ObjectId(req.pId!)});
        }

        const uri = `${redirect_uri}?code=${authToken}`
        return res.status(302).redirect(uri)
    }

    static async regenerateToken(req: Request, res: Response) {
        const userId = req.user;
        const user = await User.findById(userId!);

        if (!user) {
            throw ApiError.BadRequest("Unknown user");
        }

        const claims: JWTClaims = {
            iss: `${process.env.ISSUER}`,
            email: user.email,
            email_verified: Boolean(user.isVerified),
            exp: new Date().getTime() + 15 * 60 * 1000,
            given_name: user.lastName ? user.lastName : '',
            name: user.firstName,
            sub: String(user._id)
        }
        const accessToken = await generateAccessToken(claims);
        const refreshToken = await generateRefreshToken({id: String(user._id), email: user.email});

        return res.status(200).json(ApiResponse.OK("Token regenerated successfully.", {
            accessToken,
            refreshToken
        }));
    }

    static async userInfo(req: Request, res: Response) {
        const userId = req.user;
        const {client_id} = req.query as unknown as AuthorizationDecisionPayload;
        const [user, project] = await Promise.all([
                User.findById(userId!).select("firstName lastName email isVerified role"),
                Project.findOne({client_id}).select("projectName description domain redirectUrl"),
            ]
        );

        if (!user || !project) {
            throw ApiError.BadRequest("Unknown project and user");
        }

        return res.status(200).json(ApiResponse.OK("user information fetched!", user));
    }
}
