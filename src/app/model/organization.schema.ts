import { Schema, model, type Document, type Types } from "mongoose";

export interface IOrganization extends Document {
    organizationName: string;
    slug: string;
    description?: string;
    owner: Types.ObjectId;
}

const organizationSchema = new Schema<IOrganization>(
    {
        organizationName: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        slug: {
            type: String,
            required: true,
            trim: true,
            unique: true,
            lowercase: true,
        },
        description: {
            type: String,
            trim: true,
        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

export  const Organization = model<IOrganization>("Organization", organizationSchema);