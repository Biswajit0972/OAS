import { Schema, model, type Types } from "mongoose";

export interface IAuthCode {
    codeHash: string;
    userId: Types.ObjectId;
    clientId: string;
    redirectUri: string;
    scope: string[];
    codeChallenge: string;
    nonce?: string | undefined;
    expiresAt: Date;
}

const authCodeSchema = new Schema<IAuthCode>({
    codeHash:      { type: String, required: true, unique: true },
    userId:        { type: Schema.Types.ObjectId, ref: "User", required: true },
    clientId:      { type: String, required: true },
    redirectUri:   { type: String, required: true },
    scope:         { type: [String], required: true },
    codeChallenge: { type: String, required: true },
    nonce:         { type: String },
    expiresAt:     { type: Date, required: true },
});

authCodeSchema.index({ expiresAt: 1, codeHash: 1 }, { expireAfterSeconds: 0 });

export const AuthCode = model<IAuthCode>("AuthCode", authCodeSchema);