import {Schema, model, type Document, type Types} from "mongoose";

export interface IConnection extends Document {
    userId: Types.ObjectId;
    projectId: Types.ObjectId;
}

const connectionSchema = new Schema<IConnection>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        projectId: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: "Project",
        },
    },
    {
        timestamps: true,
    }
);


connectionSchema.index({ userId: 1, projectId: 1 }, { unique: true });

export const Connection = model<IConnection>("Connection", connectionSchema);