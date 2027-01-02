import * as jose from 'jose';
import type {CookieOptions, Request, Response} from "express";

import ApiError from "../../../common/utils/ApiError.js";
import ApiResponse from "../../../common/utils/ApiResponse.js";
import bcrypt from 'bcrypt';
import type {IForgotPassword, LoginInput} from "../types/types.js";
import path from "node:path";
import {generateToken} from "../../utils/verificaion.js";
import readKeys from "../../../common/utils/cert.js";
import {User} from "../../model/users.Schema.js";
import {Project} from "../../model/project.schema.js";
import {Types} from "mongoose";

const authCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: process.env.ISSUER?.startsWith("https://") ?? false,
    sameSite: 'lax',
    path: '/'
};

export default class AuthController {
    static openidConfig(req: Request, res: Response) {
        const issuer = process.env.ISSUER!;

        const config = {
                issuer,
                authorization_endpoint: `${issuer}/api/o/oauth2/v1/auth`,
                token_endpoint: `${issuer}/api/o/oauth2/v1/token`,
                userinfo_endpoint: `${issuer}/api/o/oauth2/v1/user_info`,
                jwks_uri: `${issuer}/api/auth/oauth2/v3/certs`,
                response_types_supported: ["code"],
                subject_types_supported: ["public"],
                id_token_signing_alg_values_supported: ["RS256"],
                scopes_supported: ["openid", "profile", "email"],
                token_endpoint_auth_methods_supported: ["client_secret_post"],
                claims_supported: [
                    "sub",
                    "iss",
                    "aud",
                    "exp",
                    "iat",
                    "email",
                    "email_verified",
                    "name",
                    "given_name"
                ],
                grant_types_supported: ["authorization_code"],
                code_challenge_methods_supported: ["S256"]
        };

        return res.status(200).json({
            ...config,
            ...ApiResponse.OK("OpenID configuration fetched successfully", config),
        });
    }

    static async signup(
        req: Request,
        res: Response
    ) {
        const {firstName, lastName, email, password} = req.body;

        const existingUser = await User.findOne({email});

        if (existingUser) {
            throw ApiError.Conflict("User already exists");
        }

        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            salt,
        });

        return res.status(201).json(
            ApiResponse.Created("Account created successfully", {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            })
        );
    }

    static async login(req: Request, res: Response) {
        const {email, password,client_id} = req.body as LoginInput;

        const user = await User.findOne({email});

        if (!user) {
            throw ApiError.Unauthorized("Invalid email or password");
        }

        if (!user.salt) {
            throw ApiError.Internal("User salt is missing");
        }

        const hashedPassword = await bcrypt.hash(password, user.salt);

        if (hashedPassword !== user.password) {
            throw ApiError.Unauthorized("Invalid email or password");
        }

        const now = Math.floor(Date.now() / 1000);
        let isClient;

        if (client_id) {
            isClient = await Project.findOne({clientId: client_id});
        }

        const accessToken = await generateToken({
            iss: process.env.ISSUER!,
            sub: String(user._id),
            email: user.email,
            email_verified: user.isVerified!,
            iat: now,
            exp: now + 15 * 60, // 15 minutes
            given_name: user.firstName,
            name: user.firstName,
        }, isClient? isClient._id.toString(): process.env.ISSUER!, "15m");

        const refreshToken = await generateToken({
            iss: process.env.ISSUER!,
            sub: String(user._id),
            email: user.email,
            email_verified: user.isVerified!,
            iat: now,
            exp: now + 30 * 24 * 60 * 60, // 15 minutes
            given_name: user.firstName,
            name: user.firstName,
        }, isClient? isClient._id.toString(): process.env.ISSUER!, "12h");

        return res.status(200).cookie('accessToken', accessToken, {...authCookieOptions, maxAge: 15 * 60 * 1000}).cookie('refreshToken', refreshToken, {...authCookieOptions, maxAge: 12 * 60 * 60 * 1000}).json(
            ApiResponse.OK("Login successful", {
                accessToken,
                refreshToken
            })
        );
    }

    static async deleteUserAccount(req: Request, res: Response) {
        const userId = req.user;

        if (!userId) {
            throw ApiError.BadRequest("User id is required");
        }

        const deletedUser = await User.findByIdAndDelete(userId);

        if (!deletedUser) {
            throw ApiError.NotFound("User not found");
        }

        return res.status(200).clearCookie('accessToken', {
            httpOnly: true,
            secure: authCookieOptions.secure,
            sameSite: authCookieOptions.sameSite,
            path: '/'
        }).clearCookie('refreshToken', {
            httpOnly: true,
            secure: authCookieOptions.secure,
            sameSite: authCookieOptions.sameSite,
            path: '/'
        }).json(
            ApiResponse.OK("User account deleted successfully")
        );
    }

    static async updateUserProfile(req: Request, res: Response) {
        const userId = req.user;
        const {firstName, lastName, email} = req.body;

        if (!userId) {
            throw ApiError.BadRequest("User id is required");
        }

        const updateData: Record<string, string> = {};

        if (firstName) updateData.firstName = firstName;
        if (lastName) updateData.lastName = lastName;


        if (Object.keys(updateData).length === 0) {
            throw ApiError.BadRequest("No profile data provided");
        }



        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {$set: updateData},
            {new: true, runValidators: true}
        ).select("-password -salt -refreshToken");

        if (!updatedUser) {
            throw ApiError.NotFound("User not found");
        }

        return res.status(200).json(
            ApiResponse.OK("User profile updated successfully", updatedUser)
        );
    }

    static async forgotPassword(req: Request, res: Response) {
        const {email} = req.body as IForgotPassword;


        const user = await User.findOne({email});

        if (user) {
            // TODO: Add email validation and send password reset email logic here.
        }

        return res.status(200).json(
            ApiResponse.OK("If the email exists, password reset instructions will be sent")
        );
    }

    static async getUserInfo(req: Request, res: Response) {
        const userId = req.user;

        if (!userId) {
            throw ApiError.Unauthorized("User is not authenticated");
        }

        const user = await User.findById(userId).select("-password -salt -refreshToken -verificationToken -verificationExpiry");

        if (!user) {
            throw ApiError.NotFound("User not found");
        }

        return res.status(200).json(
            ApiResponse.OK("User info fetched successfully", user)
        );
    }

    static renderSignPage(req: Request, res: Response): void {
        return res.status(200).sendFile(path.resolve("public", "Signup.html"))
    }

    static renderLoginPage(req: Request, res: Response): void {
        return res.status(200).sendFile(path.resolve("public", "Authentication.html"))
    }

    static async renderPublicKey(req: Request, res: Response) {
        const {publicKey} = await readKeys();
        const publicJwk = await jose.exportJWK(publicKey);
        const key = {...publicJwk, alg: "RS256", use: "sig"};
        return res.status(200).json({keys: [key], ...ApiResponse.OK("my-server-key", [key])})
    }
}

