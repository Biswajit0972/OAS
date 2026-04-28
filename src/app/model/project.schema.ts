import {Schema, model, type Document, type Types} from "mongoose";

export interface IProject extends Document {
    projectName: string;
    description: string;
    organization: Types.ObjectId;
    clientId: string;
    clientSecret: string;
    domain: string;
    redirectUrl: string;
    createdAt: Date;
    updatedAt: Date;
    salt: string;
}

const projectSchema = new Schema<IProject>(
    {
        projectName: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        organization: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
        },
        clientId: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        clientSecret: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        domain: {
            type: String,
            trim: true,
        },
        redirectUrl: {
            type: String,
            required: true,
            trim: true,
        },
        salt: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true,
    }
);

export const Project = model<IProject>("Project", projectSchema);
