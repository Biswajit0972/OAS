import fs from "node:fs/promises";
import crypto from "node:crypto";
import path from "node:path";
import type {Request, Response} from "express";
import {Types} from "mongoose";

import ApiError from "../../../common/utils/ApiError.js";
import {Project} from "../../model/project.schema.js";
import {User} from "../../model/users.Schema.js";
import type {IAuthQuery} from "../types/type.js";
import ApiResponse from "../../../common/utils/ApiResponse.js";
import {Connection} from "../../model/connection.schema.js";
import {generateToken} from "../../utils/verificaion.js";
import {AuthCode} from "../../model/authCode.schema.js";
import {createCsrfToken, isValidCsrfToken} from "../../../common/utils/csrf.js";


export default class OAuth {
    static async renderConsentPage(req: Request, res: Response) {
        const {
            client_id,
            redirect_uri,
            response_type,
            scope,
            state,
            code_challenge,
            code_challenge_method,
            nonce
        } = res.locals.query as IAuthQuery;

        const [project, user] = await Promise.all([
            Project.findOne({clientId: client_id}).select("projectName description domain redirectUrl"),
            User.findById(req.user).select("firstName lastName email")
        ]);

        if (!project) {
            throw ApiError.NotFound("client not registered!");
        }

        if (!user) {
            throw ApiError.NotFound("user not found");
        }

        const consentTemplate = await fs.readFile(path.resolve("public", "consent.html"), "utf8");

        const fullName = `${user.firstName} ${user.lastName}`.trim();
        const existing = req.cookies?.csrfToken;
        const csrfToken = existing && isValidCsrfToken(existing, req.user)
            ? existing
            : createCsrfToken(req.user);

        const consentData = {
            clientName: project.projectName,
            clientDomain: project.domain || new URL(project.redirectUrl).host,
            redirectUri: redirect_uri,
            responseType: response_type,
            state,
            scope: scope.length ? scope : ["openid", "profile", "email"],
            email: user.email,
            fullName,
            issuer: process.env.ISSUER || "",
            code_challenge, code_challenge_method,
            csrfToken,
            nonce,
        };


        return res
            .cookie("csrfToken", csrfToken, {
                httpOnly: true,
                sameSite: "strict",
                secure: process.env.ISSUER?.startsWith("https://") ?? false,
                path: "/api/o/oauth2/v1/auth",
            })
            .set("X-Frame-Options", "DENY")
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
        const {
            redirect_uri,
            decision,
            state,
            code_challenge_method,
            scope,
            code_challenge,
            client_id,
            nonce
        } = res.locals.query as IAuthQuery;

        if (!decision) {
            throw ApiError.BadRequest("Unknown decision ID");
        }

        const url = new URL(redirect_uri);
        url.searchParams.set("state", state ? state : "");
        url.searchParams.set("code_challenge", code_challenge);
        url.searchParams.set("code_challenge_method", code_challenge_method);
        url.searchParams.set("scope", scope.join(" "));

        if (decision === 'deny') {
            url.searchParams.set("error", "access_denied");
            url.searchParams.set("error_description", "The user denied the request");
            return res.redirect(303, url.toString());
        }

        const userId = req.user;

        const user = await User.findById({_id: userId});

        if (!user) {
            throw ApiError.BadRequest("Unknown user");
        }

        const code = crypto.randomBytes(32).toString("base64url");

        await AuthCode.create({
            codeHash: crypto.createHash("sha256").update(code).digest("base64url"),
            userId: user._id,
            clientId: client_id,
            redirectUri: redirect_uri,
            scope,
            codeChallenge: code_challenge,
            nonce,
            expiresAt: new Date(Date.now() + 60_000),
        });

        await Connection.updateOne(
            {userId: user._id, projectId: new Types.ObjectId(req.pId)},
            {$setOnInsert: {userId: user._id, projectId: new Types.ObjectId(req.pId)}},
            {upsert: true}
        );

        url.searchParams.set("code", code);

        return res.redirect(303, url.toString());
    }

    static async generateToken(req: Request, res: Response) {

        const userId = req.user;
        const user = await User.findById(userId!);

        if (!user) {
            throw ApiError.NotFound("Unknown user");
        }

        const now = Math.floor(Date.now() / 1000);

        const claims = {
            iss: process.env.ISSUER!,
            sub: String(user._id),
            email: user.email,
            email_verified: user.isVerified!,
            iat: now,
            exp: now + 15 * 60, // 15 minutes
            given_name: user.firstName,
            name: user.firstName,
            role: user.role
        }

        const accessToken = await generateToken(claims, req.pId, '15m');

        const refreshToken = await generateToken(claims, req.pId, '12h');

        const {client_id} = req.body;
        const nonce = res.locals.nonce as string | undefined;
        const idToken = await generateToken({...claims, ...(nonce ? {nonce} : {})}, client_id, '15m');

        // Standard OAuth/OIDC fields at the top level; `data` stays for existing clients.
        // No top-level refresh_token: there is no refresh grant yet.
        return res.set("Cache-Control", "no-store").status(200).json({
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 15 * 60,
            id_token: idToken,
            scope: (res.locals.scope as string[]).join(" "),
            ...ApiResponse.OK("Token regenerated successfully.", {accessToken, refreshToken}),
        });
    }

    static async userInfo(req: Request, res: Response) {
        const userId = req.user;
        const projectId = req.pId;
        // const isUserRelatedWithProject = await Connection.findOne({userId: userId!, projectId});

        const user = await User.findById(userId).select("firstName lastName role isVerified email");

        return res.status(200).json({
            sub: String(user!._id),
            email: user!.email,
            email_verified: user!.isVerified,
            name: `${user!.firstName} ${user!.lastName}`,
            given_name: user!.firstName,
            family_name: user!.lastName,
            ...ApiResponse.OK("user information fetched!", user),
        });
    }
}
