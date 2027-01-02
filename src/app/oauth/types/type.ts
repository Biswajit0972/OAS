import {z} from 'zod'

export interface AuthorizationDecisionPayload {
    client_id: string;
    redirect_uri: string;
    response_type: "code";
    scope: string;
    state: string;
    decision?: "approve" | "deny";
    client_secret?: string;
}

const ALLOWED_SCOPES = ["openid", "profile", "email"];

export const authorizeQuerySchema = z.object({
    client_id: z.string().min(1),
    redirect_uri: z.url(), // Zod 3: z.string().url()
    response_type: z.literal("code"),
    scope: z.string()
        .min(1)
        .transform(s => s.split(" ").filter(Boolean))
        .refine(
            list => list.length > 0 && list.every(s => ALLOWED_SCOPES.includes(s)),
            "Invalid scope"
        ),
    state: z.string().optional(),
    nonce: z.string().optional(),
    code_challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/, "Invalid S256 code_challenge"),
    code_challenge_method: z.literal("S256"),
    decision: z.enum(["approve", "deny"]).optional(),
    code: z.string().optional(),
    csrf_token: z.string().optional(), // keep it: zod strips unknown keys
});

export const bodySchema = z.object({
    client_secret: z.string().startsWith("secret_"),
});

export const tokenSchema = bodySchema.extend({
    grant_type: z.literal("authorization_code"),
    client_id: z.string().min(1),
    code: z.string().min(1),
    redirect_uri: z.url(),
    code_verifier: z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/),
});

export type IToken = z.infer<typeof tokenSchema>;

export type IAuthBody = z.infer<typeof bodySchema>;

export type IAuthQuery = z.infer<typeof authorizeQuerySchema>